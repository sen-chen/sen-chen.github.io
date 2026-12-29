// Run from any directory: node scripts/build-pages.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const { papers, selected } = JSON.parse(fs.readFileSync(path.join(root, 'data/publications.json'), 'utf8'));
const funding = JSON.parse(fs.readFileSync(path.join(root, 'data/funding.json'), 'utf8'));
const conferences = JSON.parse(fs.readFileSync(path.join(root, 'data/conference-dates.json'), 'utf8'));
const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (href, text, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${escape(href)}" target="_blank" rel="noopener">${escape(text)}</a>`;
const seen = new Set();
for (const paper of papers) {
  if (!paper.id || seen.has(paper.id)) throw new Error(`Duplicate or missing ID: ${paper.id}`);
  seen.add(paper.id);
  if (!paper.title || !paper.authorsHtml || !paper.venue) throw new Error(`Incomplete paper: ${paper.id}`);
  if (paper.doi && !/^10\.\d{4,9}\/\S+$/.test(paper.doi)) throw new Error(`Invalid DOI: ${paper.id}`);
  for (const field of ['acceptanceYear', 'publicationYear']) {
    if (paper[field] !== null && (!Number.isInteger(paper[field]) || paper[field] < 1900)) throw new Error(`Invalid ${field}: ${paper.id}`);
  }
  if (paper.href && paper.href.startsWith('./') && !fs.existsSync(path.join(root, paper.href))) throw new Error(`Missing PDF: ${paper.href}`);
}
function fundingDetails(paper) {
  const entry = funding[paper.id];
  if (!entry) return '';
  let content;
  if (entry.status === 'reported') {
    const page = entry.pages.match(/^\d+/)?.[0];
    const source = link(entry.source + (page ? `#page=${page}` : ''), `Source PDF · p. ${entry.pages} ↗`);
    const grants = entry.grantIds.length
      ? `<p><strong>Grant IDs</strong> ${escape(entry.grantIds.join(', '))}</p>`
      : '';
    content = `${grants}<p>${escape(entry.statement)}</p><p>${source}</p>`;
  } else {
    content = entry.status === 'no-local-pdf'
      ? '<p>Funding has not been checked. No local PDF was available.</p>'
      : '<p>No funding statement was found in the local PDF.</p>';
  }
  return `<details class="paper-funding"><summary>Funding</summary><div class="paper-funding-content">${content}</div></details>`;
}
const conferenceByPaper = new Map();
for (const [start, end, source, paperIds, location, tentative = false] of conferences) {
  if (!start || !location?.trim() || (end && end < start)) {
    throw new Error(`Missing location or invalid conference dates: ${paperIds}`);
  }
  for (const suffix of paperIds) {
    const id = `paper-${suffix}`;
    if (!seen.has(id) || conferenceByPaper.has(id)) throw new Error(`Invalid conference date entry: ${id}`);
    conferenceByPaper.set(id, { start, end, source, location, tentative });
  }
}
function conferenceDate(paper) {
  const event = conferenceByPaper.get(paper.id);
  if (!event) return '';
  const { start, end, source, location, tentative } = event;
  const date = `<time datetime="${escape(start)}">${escape(start)}</time>`;
  const range = end ? `${date} – <time datetime="${escape(end)}">${escape(end)}</time>` : date;
  return ` <span class="paper-conference-date">· ${escape(location)} · ${range}${tentative ? ' (tentative)' : ''}${source ? ` · ${link(source, 'Schedule ↗')}` : ''}</span>`;
}
function article(paper) {
  const year = paper.publicationYear || paper.acceptanceYear;
  const years = paper.acceptanceYear === null ? '' : ` data-acceptyear="${paper.acceptanceYear}" data-pubyear="${year}"`;
  const downloadLabel = paper.href?.startsWith('https://arxiv.org/') ? 'arXiv ↗' : 'PDF ↗';
  return `<article class="paper" id="${escape(paper.id)}"${years} data-topics="${escape(paper.topics.join(' '))}"${paper.award ? ' data-award="true"' : ''}>
  ${paper.award ? `<div class="paper-award"><span class="award-label"><span aria-hidden="true">★</span> ${escape(paper.award)}</span></div>` : ''}
  <div class="paper-heading">
    <h3 class="paper-title">${paper.href ? link(paper.href, paper.title) : escape(paper.title)}</h3>
    <div class="paper-links">${paper.href ? link(paper.href, downloadLabel) : '<span class="pdf-pending">PDF forthcoming</span>'}</div>
  </div>
  <p class="paper-authors">${paper.authorsHtml}</p>
  <p class="paper-venue">${escape(paper.venue)}${conferenceDate(paper)}</p>
  ${paper.doi ? `<p class="paper-details">${paper.doi.startsWith('10.48550/') ? 'arXiv DOI' : 'DOI'} ${link('https://doi.org/' + paper.doi, paper.doi)}</p>` : ''}
  ${paper.details ? `<p class="paper-details">${escape(paper.details)}</p>` : ''}
  ${paper.versionNote ? `<p class="paper-details paper-version">${escape(paper.versionNote)}</p>` : ''}
  ${fundingDetails(paper)}
</article>`;
}
function replaceBlock(file, name, content) {
  const filename = path.join(root, file);
  const source = fs.readFileSync(filename, 'utf8');
  const start = `<!-- BEGIN ${name} -->`, end = `<!-- END ${name} -->`;
  const a = source.indexOf(start), b = source.indexOf(end);
  if (a < 0 || b < a) throw new Error(`Missing ${name} markers in ${file}`);
  const result = (source.slice(0, a + start.length) + '\n' + content + '\n' + source.slice(b)).replace(/[\t ]+$/gm, '');
  if (process.argv.includes('--check')) {
    if (result.replace(/\r\n/g, '\n') !== source.replace(/\r\n/g, '\n')) throw new Error(`Generated content is stale in ${file}. Run node scripts/build-pages.cjs`);
  } else fs.writeFileSync(filename, result);
}
const preprints = papers.filter(p => p.acceptanceYear === null);
const years = [...new Set(papers.filter(p => p.acceptanceYear !== null).map(p => p.acceptanceYear))].sort((a,b) => b-a);
const preprintHTML = preprints.length ? `<section id="preprints" aria-labelledby="preprints-heading"><h2 class="year" id="preprints-heading">Preprints</h2>\n${preprints.map(article).join('\n')}\n</section>` : '';
replaceBlock('pubs.html', 'PUBLICATIONS', preprintHTML + '\n' + years.map(year => `<h2 class="year" id="y${year}">${year}</h2>\n` + papers.filter(p => p.acceptanceYear === year).map(article).join('\n')).join('\n'));
replaceBlock('pubs.html', 'YEAR INDEX', (preprints.length ? '<a href="#preprints">Preprints</a>\n' : '') + years.map(y => `<a href="#y${y}">${y}</a>`).join('\n'));
const selectedPapers = selected.map(id => {
  const paper = papers.find(p => p.id === id);
  if (!paper) throw new Error(`Unknown selected paper: ${id}`);
  return paper;
});
for (const [file, zh] of [['index.html', false], ['index-ch.html', true]]) {
  const rows = selectedPapers.map(p => {
    const year = p.publicationYear || p.acceptanceYear;
    const venue = p.venue.split(',')[0].replace(/\b\d{4}\b/, '').trim();
    return `<li class="selected-paper">
  <div class="selected-meta"><span class="selected-venue">${escape(venue)}</span><span class="selected-year">${year}</span></div>
  <h3 class="selected-heading">${p.href ? link(p.href, p.title, 'selected-title') : `<a class="selected-title" href="./pubs.html#${escape(p.id)}">${escape(p.title)}</a>`}</h3>
  <div class="selected-links">${p.href ? link(p.href, 'PDF ↗') : '<span class="pdf-pending">PDF forthcoming</span>'}<a href="./pubs.html#${escape(p.id)}">${zh ? '论文详情' : 'Details'} <span aria-hidden="true">→</span></a>${p.award ? `<span class="selected-award"><span aria-hidden="true">☆</span> ${escape(p.award)}</span>` : ''}</div>
</li>`;
  });
  replaceBlock(file, 'SELECTED PUBLICATIONS', `<ul class="list selected-list">\n${rows.join('\n')}\n</ul>\n<div class="selected-bottom"><span>${zh ? '期刊年份优先采用正式出版年份。' : 'Journal years use publication years where available.'}</span><a href="./pubs.html">${zh ? '查看完整论文列表 →' : 'View all publications →'}</a></div>`);
}
console.log(`Generated ${papers.length} publications and ${selected.length} selected publications in both languages.`);
