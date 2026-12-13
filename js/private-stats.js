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

  function countStats() {
    var counts = { soloFirst: 0, coFirst: 0, soloCorresponding: 0, coCorresponding: 0 };
    papersRoot.querySelectorAll('.paper').forEach(function (paper) {
      var venue = paper.querySelector('.paper-venue');
      if (!venue || !/CCF-A|SCI-Q1/.test(venue.textContent) || !/Research Paper/.test(venue.textContent)) return;
      var authors = authorsFor(paper);
      var senIndex = authors.findIndex(isSenChen);
      if (senIndex < 0) return;
      var sen = authors[senIndex];
      var firstTagged = /<sup>\s*#\s*<\/sup>/.test(sen);
      if (senIndex === 0) {
        if (firstTagged) counts.coFirst += 1;
        else counts.soloFirst += 1;
      } else if (firstTagged) {
        counts.coFirst += 1;
      }
      var correspondingCount = authors.filter(function (author) { return /\*/.test(author); }).length;
      if (/\*/.test(sen)) {
        if (correspondingCount > 1) counts.coCorresponding += 1;
        else counts.soloCorresponding += 1;
      }
    });
    document.getElementById('stats-solo-first').textContent = counts.soloFirst;
    document.getElementById('stats-co-first').textContent = counts.coFirst;
    document.getElementById('stats-solo-corresponding').textContent = counts.soloCorresponding;
    document.getElementById('stats-co-corresponding').textContent = counts.coCorresponding;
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
