const test = require('node:test');
const assert = require('node:assert/strict');
const { clips, cleanUrl, findPairs, coverageCount, exampleDecisions, comparePolicies } = require('./review.js');

test('tracking tags are removed but edition and article identifiers survive', () => {
  const raw = 'https://a.example/story?id=7&utm_source=x&edition=am&UTM_campaign=y&gclid=z&fbclid=w';
  assert.equal(cleanUrl(raw), 'https://a.example/story?id=7&edition=am');
});

test('both matching rules work independently and leave the singleton out', () => {
  const pairs = findPairs(clips);
  assert.deepEqual(pairs.map(p => [p.id, p.sameTitle, p.sameUrl]), [
    ['C01/C02', true, true],
    ['C03/C04', true, false],
    ['C05/C06', true, false],
    ['C07/C08', false, true],
  ]);
});

test('same title across outlets cannot collapse two placements', () => {
  const pairs = findPairs(clips);
  assert.equal(coverageCount(clips, pairs, {}), 9);
  assert.equal(coverageCount(clips, pairs, { 'C03/C04': 'merge' }), 9);
  assert.equal(coverageCount(clips, pairs, { 'C01/C02': 'merge', 'C03/C04': 'related' }), 8);
});

test('overlapping approvals leave one placement and preserve source records', () => {
  const records = ['A', 'B', 'C'].map(id => ({ ...clips[0], id }));
  const decisions = { 'A/B': 'merge', 'A/C': 'merge', 'B/C': 'merge' };
  assert.equal(coverageCount(records, findPairs(records), decisions), 1);
  assert.equal(records.length, 3);
});

test('three policies give distinct totals for the nine fictional clips', () => {
  assert.deepEqual(comparePolicies(clips), {
    headlines: 6,
    separateUpdates: 8,
    combinedUpdates: 7,
  });
});

test('the example saves a full review and lets the user combine revisions', () => {
  const pairs = findPairs(clips);
  const decisions = exampleDecisions(pairs);
  assert.deepEqual(decisions, {
    'C01/C02': 'merge',
    'C03/C04': 'related',
    'C05/C06': 'keep',
    'C07/C08': 'keep',
  });
  assert.equal(coverageCount(clips, pairs, decisions), 8);
  decisions['C07/C08'] = 'merge';
  assert.equal(coverageCount(clips, pairs, decisions), 7);
  assert.equal(coverageCount(clips, pairs, exampleDecisions(pairs)), 8);
  assert.equal(coverageCount(clips, pairs, {}), 9);
});

test('counts follow the input, including normalized titles across outlets', () => {
  const second = { ...clips[0], id: 'extra', outlet: 'Outlet X', title: '  DEMO  EXCHANGE adds a weekly reserve report ' };
  assert.deepEqual(comparePolicies([clips[0], second]), {
    headlines: 1,
    separateUpdates: 2,
    combinedUpdates: 2,
  });
});
