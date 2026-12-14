const pairs = findPairs(clips);
const decisions = {};
const labels = { keep: 'Kept separate', merge: 'Merged', related: 'Related coverage' };
const select = selector => document.querySelector(selector);
const filters = document.querySelectorAll('[data-filter]');
let filter = 'all';
let current = pairs[0].id;

function visiblePairs() {
  return pairs.filter(({ id }) => filter === 'all' || Boolean(decisions[id]) === (filter === 'reviewed'));
}

function article(clip) {
  return `<article>
    <div class="eyebrow">${clip.outlet} <small>${clip.id}</small></div>
    <h3>${clip.title}</h3>
    <code>${clip.url}</code>
  </article>`;
}

function detail(pair) {
  const { id, a, b, sameTitle, sameUrl, crossOutlet } = pair;
  const reason = crossOutlet
    ? 'Two outlets published these clips. You can flag a possible reprint and still count both placements.'
    : sameUrl
      ? 'The links match after removing tracking parameters. Check for headline changes before merging.'
      : 'The headlines match, but the links differ. Separate editions can share a headline.';
  const action = crossOutlet ? 'related' : 'merge';
  return `<div class="line"><span class="eyebrow">Compare clips</span><span>${id}</span></div>
    ${article(a)}${article(b)}
    <div class="evidence">
      <b>Match evidence</b>
      <div class="tags"><span>${sameTitle ? 'Same headline' : 'Different headlines'}</span>
      <span>${sameUrl ? 'Same cleaned URL' : 'Different URLs'}</span>
      <span>${crossOutlet ? 'Different outlets' : 'Same outlet'}</span></div>
      ${sameUrl ? `<code>Cleaned URL · ${cleanUrl(a.url)}</code>` : ''}
      <p>${reason}</p>
    </div>
    <div class="actions">
      <button data-choice="keep">Keep separate</button>
      <button class="primary" data-choice="${action}">${crossOutlet ? 'Mark related · keep both' : 'Merge · count once'}</button>
    </div>
    ${decisions[id] ? `<p class="status">${labels[decisions[id]]} <button data-choice="undo">Undo</button></p>` : ''}`;
}

function render() {
  const rows = visiblePairs();
  const active = rows.find(p => p.id === current) || rows[0];
  current = active?.id;
  const done = Object.keys(decisions).length;
  const count = coverageCount(clips, pairs, decisions);
  select('#summary').innerHTML = `<span><strong>${clips.length}</strong> Source clips</span>
    <span><strong>${pairs.length - done}</strong> Pairs pending</span>
    <span><strong>${count}</strong> Counted placements</span>
    <span class="progress">${done} of ${pairs.length} reviewed <progress value="${done}" max="${pairs.length}"></progress></span>`;
  filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === filter));
  select('#queue').innerHTML = rows.map(({ id, a, b }) =>
    `<button data-pair="${id}" aria-pressed="${id === current}">
      <span class="line"><small>${a.outlet === b.outlet ? a.outlet : a.outlet + ' + ' + b.outlet}</small>
      <small class="${decisions[id] ? 'done' : ''}">${labels[decisions[id]] || 'Pending'}</small></span>
      ${a.title}</button>`).join('') || '<p>No pairs in this view.</p>';
  select('#detail').innerHTML = active ? detail(active) : '<p>Choose All to see every pair.</p>';
}

filters.forEach(button => button.onclick = () => {
  filter = button.dataset.filter;
  render();
});
select('#queue').onclick = event => {
  const button = event.target.closest('[data-pair]');
  if (!button) return;
  current = button.dataset.pair;
  render();
  select('#queue [aria-pressed="true"]').focus({ preventScroll: true });
};
select('#detail').onclick = event => {
  const choice = event.target.dataset.choice;
  if (!choice) return;
  if (choice === 'undo') delete decisions[current];
  else decisions[current] = choice;
  render();
};
select('#reset').onclick = () => {
  for (const key of Object.keys(decisions)) delete decisions[key];
  filter = 'all';
  current = pairs[0].id;
  render();
};
select('#download').onclick = () => {
  const log = pairs.map(pair => ({ ...pair, decision: decisions[pair.id] || 'pending' }));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(log, null, 2)], { type: 'application/json' }));
  link.download = 'review-log.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();
