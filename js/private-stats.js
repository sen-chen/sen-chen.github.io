(function () {
  'use strict';

  // Replace this placeholder with a password of your choice.
  // A password embedded in a static website is visible in its source code.
  var ACCESS_PASSWORD = 'Tiger1314@';
  var unlockButton = document.getElementById('private-stats-unlock');
  var lockButton = document.getElementById('private-stats-lock');
  var panel = document.getElementById('private-stats-panel');
  var section = document.getElementById('private-stats-section');
  var papersRoot = document.getElementById('papers-container');
  if (!unlockButton || !panel || !papersRoot) return;

  function isSenChen(author) {
    return author.replace(/<[^>]*>/g, '').replace(/[\*#]/g, '').trim() === 'Sen Chen';
  }

  function authorsFor(paper) {
    var line = paper.querySelector('.paper-authors');
    if (!line) return [];
    return line.innerHTML
      .replace(/,\s*and\s+/g, ', ')
      .replace(/\s+and\s+/g, ', ')
      .split(/,\s*/)
      .filter(Boolean);
  }

  // Keep the full list even when the search UI detaches filtered papers.
  var papers = Array.from(papersRoot.querySelectorAll('.paper'));
  var categories = [
    ['CCF-A research', /CCF-A Research Paper/i],
    ['SCI-Q1 research', /SCI-Q1 Research Paper/i],
    ['Workshop', /Workshop/i],
    ['Companion', /Companion Paper/i],
    ['Demo', /Demo Paper/i],
    ['SEIP', /SEIP Paper/i],
    ['Industry track', /Industry Track/i],
    ['Poster', /Poster Paper/i],
    ['CCF-B', /CCF-B/i],
    ['CCF-C', /CCF-C/i],
    ['Preprint', /^Preprint/i],
    ['Other', /.*/]
  ];

  function breakdown(label, group) {
    var counts = {
      'Solo first author': 0,
      'Co-first author': 0,
      'Solo corresponding author': 0,
      'Co-corresponding author': 0
    };
    group.forEach(function (paper) {
      var authors = authorsFor(paper);
      var index = authors.findIndex(isSenChen);
      if (index < 0) return;
      var sen = authors[index];
      if (sen.includes('#')) counts['Co-first author']++;
      else if (index === 0) counts['Solo first author']++;
      if (sen.includes('*')) {
        var corresponding = authors.filter(function (name) { return name.includes('*'); });
        counts[corresponding.length > 1 ? 'Co-corresponding author' : 'Solo corresponding author']++;
      }
    });
    var details = document.createElement('details');
    var summary = document.createElement('summary');
    summary.textContent = label;
    var total = document.createElement('strong');
    total.textContent = group.length;
    summary.appendChild(total);
    details.appendChild(summary);
    var list = document.createElement('ul');
    Object.keys(counts).forEach(function (role) {
      var item = document.createElement('li');
      item.textContent = role + ': ' + counts[role];
      list.appendChild(item);
    });
    details.appendChild(list);
    return details;
  }

  function countStats() {
    var groups = new Map();
    var research = [];
    papers.forEach(function (paper) {
      var venue = paper.querySelector('.paper-venue');
      var text = venue ? venue.textContent : '';
      var label = categories.find(function (entry) { return entry[1].test(text); })[0];
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(paper);
      if (/CCF-A|SCI-Q1/.test(text) && /Research Paper/.test(text)) research.push(paper);
    });
    document.getElementById('stats-total').textContent = papers.length;
    document.getElementById('stats-research').replaceChildren(
      breakdown('CCF-A / SCI-Q1 research papers', research)
    );
    var types = document.getElementById('stats-types');
    types.replaceChildren();
    categories.forEach(function (entry) {
      var label = entry[0];
      if (groups.has(label)) types.appendChild(breakdown(label, groups.get(label)));
    });
  }

  unlockButton.addEventListener('click', function () {
    var entered = window.prompt('Enter the statistics password:');
    if (entered === null) return;
    if (entered !== ACCESS_PASSWORD) {
      window.alert('Incorrect password.');
      return;
    }
    countStats();
    section.hidden = false;
    panel.hidden = false;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if (lockButton) lockButton.addEventListener('click', function () {
    panel.hidden = true;
    section.hidden = true;
  });
})();
