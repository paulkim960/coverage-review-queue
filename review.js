// Fictional sample. The outlet ID is supplied by the clipping feed.
const clips = [
  ['C01', 'Outlet A', 'Demo exchange adds a weekly reserve report', 'https://a.example/report?week=3&utm_source=email'],
  ['C02', 'Outlet A', 'Demo exchange adds a weekly reserve report', 'https://a.example/report?week=3'],
  ['C03', 'Outlet B', 'Sample index switches to hourly pricing', 'https://b.example/index'],
  ['C04', 'Outlet C', 'Sample index switches to hourly pricing', 'https://c.example/markets/prices'],
  ['C05', 'Outlet D', 'Test network opens a second pilot', 'https://d.example/brief?edition=am'],
  ['C06', 'Outlet D', 'Test network opens a second pilot', 'https://d.example/brief?edition=pm'],
  ['C07', 'Outlet E', 'Mock fund publishes a fee schedule', 'https://e.example/fees?utm_medium=social'],
  ['C08', 'Outlet E', 'Mock fund revises its fee schedule', 'https://e.example/fees'],
  ['C09', 'Outlet F', 'Trial ledger adds a third validator', 'https://f.example/ledger'],
].map(([id, outlet, title, url]) => ({ id, outlet, title, url }));

function cleanUrl(raw) {
  const url = new URL(raw);
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_.+|fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
  }
  return url.href;
}

function cleanTitle(title) {
  return title.toLowerCase().trim().replace(/\s+/g, ' ');
}

function findPairs(records) {
  const pairs = [];
  records.forEach((a, index) => {
    for (const b of records.slice(index + 1)) {
      const sameUrl = cleanUrl(a.url) === cleanUrl(b.url);
      const sameTitle = cleanTitle(a.title) === cleanTitle(b.title);
      if (!sameUrl && !sameTitle) continue;
      const crossOutlet = a.outlet !== b.outlet;
      pairs.push({ id: a.id + '/' + b.id, a, b, sameUrl, sameTitle, crossOutlet });
    }
  });
  return pairs;
}

// Only count a clip once even when several approved links connect it.
function coverageCount(records, pairs, decisions) {
  const groups = new Map(records.map(r => [r.id, r.id]));
  for (const { id, a, b } of pairs) {
    if (a.outlet !== b.outlet || decisions[id] !== 'merge') continue;
    const from = groups.get(b.id);
    const to = groups.get(a.id);
    for (const [key, group] of groups) {
      if (group === from) groups.set(key, to);
    }
  }
  return new Set(groups.values()).size;
}

// Replay two editorial policies on the same pairs. Neither changes the input.
function exampleDecisions(pairs, mergeUpdates = false) {
  const decisions = {};
  for (const { id, crossOutlet, sameUrl, sameTitle } of pairs) {
    if (crossOutlet) decisions[id] = 'related';
    else if (sameUrl && (sameTitle || mergeUpdates)) decisions[id] = 'merge';
    else decisions[id] = 'keep';
  }
  return decisions;
}

function comparePolicies(records, pairs = findPairs(records)) {
  return {
    // The headline-only baseline ignores outlets and URLs entirely.
    headlines: new Set(records.map(record => cleanTitle(record.title))).size,
    separateUpdates: coverageCount(records, pairs, exampleDecisions(pairs)),
    combinedUpdates: coverageCount(records, pairs, exampleDecisions(pairs, true)),
  };
}

if (typeof module !== 'undefined') {
  module.exports = { clips, cleanUrl, findPairs, coverageCount, exampleDecisions, comparePolicies };
}
