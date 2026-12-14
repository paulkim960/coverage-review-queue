const pairs = findPairs(clips);
const counts = comparePolicies(clips, pairs);
let decisions = {};
const labels = { keep: 'Kept separate', merge: 'Merged', related: 'Related coverage' };
const select = selector => document.querySelector(selector);
const filters = document.querySelectorAll('[data-filter]');
let filter = 'all';
let current = pairs[0].id;

select('#sampleSize').textContent = clips.length;
for (const [rule, value] of Object.entries(counts)) {
  select('#' + rule).textContent = value;
}
select('#apply').textContent = `Try the ${counts.separateUpdates}-placement example`;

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
  let reason;
  if (crossOutlet) {
    reason = 'Two outlets published these clips. You can flag a possible reprint and still count both placements.';
  } else if (!sameUrl) {
    reason = 'The two links identify morning and evening editions. A headline match alone would drop one.';
  } else if (sameTitle) {
    reason = 'Remove the newsletter tracking tag and both links lead to the same article.';
  } else {
    reason = 'This outlet changed the headline at the same URL. Keep both to count updates or merge to count the page once.';
  }
  const action = crossOutlet ? 'related' : 'merge';
  return `<div class="line"><h2 class="eyebrow">Compare clips</h2><span>${id}</span></div>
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
    <span><strong>${count}</strong> Your placements</span>
    <span class="progress">${done} of ${pairs.length} reviewed <progress aria-label="Pairs reviewed" value="${done}" max="${pairs.length}"></progress></span>`;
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
  select('#detail').focus({ preventScroll: true });
};

function loadReview(next) {
  decisions = next;
  filter = 'all';
  current = pairs[0].id;
  render();
}
select('#apply').onclick = () => loadReview(exampleDecisions(pairs));
select('#reset').onclick = () => loadReview({});

select('#download').onclick = () => {
  const log = pairs.map(pair => ({ ...pair, decision: decisions[pair.id] || 'pending' }));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(log, null, 2)], { type: 'application/json' }));
  link.download = 'review-log.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();
