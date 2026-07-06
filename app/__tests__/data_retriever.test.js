// Standalone test harness for the schedule logic. Runs on plain Node with a
// small on-the-fly Babel transform (Metro/babel-preset-expo is not needed for
// this pure-JS module). Run with:  node __tests__/data_retriever.test.js
//
// Verifies the real routing behaviour:
//   - single-ring routes return only that ring's departures
//   - stops served by BOTH rings merge departures from both, sorted by time
//   - a shared origin travelling to a Ring 2-only stop does NOT leak bogus
//     Ring 1 departures (the bug the old fallback logic had)
//   - unsupported pairs are reported invalid, distinct from end-of-day empty
//   - minutesUntil countdown is computed correctly

const path = require('path');
const babel = require('@babel/core');

const projDir = path.resolve(__dirname, '..');
const Module = require('module');
const origCompile = Module.prototype._compile;
Module.prototype._compile = function (content, filename) {
  const norm = filename.split(path.sep).join('/');
  if (norm.startsWith(projDir.split(path.sep).join('/')) && filename.endsWith('.js') && !norm.includes('node_modules')) {
    const out = babel.transformSync(content, {
      filename,
      presets: [['@babel/preset-env', { targets: { node: 'current' } }]],
    });
    return origCompile.call(this, out.code, filename);
  }
  return origCompile.call(this, content, filename);
};

const { getUpcomingDepartures, getNextTime } = require(path.join(projDir, 'data_retriever.js'));

let pass = 0;
let fail = 0;
function assert(name, cond, extra) {
  if (cond) {
    pass++;
    console.log('PASS', name);
  } else {
    fail++;
    console.log('FAIL', name, extra !== undefined ? JSON.stringify(extra) : '');
  }
}
function at(h, m) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

// Single-ring route (Ring 1 only): 1100 -> G1
{
  const r = getUpcomingDepartures('1100', 'G1', at(6, 59));
  assert('R1-only route valid', r.valid === true, r);
  assert('R1-only has departures', r.departures.length > 0, r.departures.length);
  assert('R1-only all ring=1', r.departures.every((d) => d.ring === 1), r.departures.slice(0, 3));
  assert('R1-only sorted by time', r.departures.every((d, i, a) => i === 0 || a[i - 1].minutesUntil <= d.minutesUntil));
}

// Single-ring route (Ring 2 only): 40 -> 420
{
  const r = getUpcomingDepartures('40', '420', at(6, 59));
  assert('R2-only route valid', r.valid === true, r);
  assert('R2-only all ring=2', r.departures.length > 0 && r.departures.every((d) => d.ring === 2), r.departures.slice(0, 3));
}

// Shared origin -> Ring 2-only destination: 1050 -> 420 (old code leaked Ring 1)
{
  const r = getUpcomingDepartures('1050', '420', at(6, 59));
  assert('shared->r2 route valid', r.valid === true, r);
  assert('shared->r2 only ring2 (no bogus ring1)', r.departures.length > 0 && r.departures.every((d) => d.ring === 2), r.departures.slice(0, 4));
}

// Both rings serve G1 -> 210: departures merged from both rings
{
  const r = getUpcomingDepartures('G1', '210', at(6, 59));
  assert('G1->210 valid', r.valid === true, r);
  const rings = new Set(r.departures.map((d) => d.ring));
  assert('G1->210 uses BOTH rings (merge)', rings.has(1) && rings.has(2), [...rings]);
  assert('G1->210 merged sorted', r.departures.every((d, i, a) => i === 0 || a[i - 1].minutesUntil <= d.minutesUntil));
}

// Same stop -> invalid
{
  const r = getUpcomingDepartures('G1', 'G1', at(6, 59));
  assert('same-stop invalid', r.valid === false, r);
}

// Unsupported pair: 40 (Ring 2 only) -> 280 (Ring 1 only)
{
  const r = getUpcomingDepartures('40', '280', at(6, 59));
  assert('unsupported pair invalid', r.valid === false, r);
}

// End of day: valid route but no buses left
{
  const r = getUpcomingDepartures('1100', 'G1', at(23, 59));
  assert('end-of-day valid but empty', r.valid === true && r.departures.length === 0, r);
}

// Countdown: origin 1100 departs 07:00,07:20,...  At 07:00 -> next 07:20 (20 min)
{
  const r = getUpcomingDepartures('1100', 'G1', at(7, 0));
  const first = r.departures[0];
  assert('minutesUntil at 07:00 -> 20', first && first.time === '07:20' && first.minutesUntil === 20, first);
  assert('time formatted HH:MM', first && /^\d{2}:\d{2}$/.test(first.time), first && first.time);
}
// At 06:59 the 07:00 bus is still catchable -> 1 minute
{
  const r = getUpcomingDepartures('1100', 'G1', at(6, 59));
  const first = r.departures[0];
  assert('minutesUntil at 06:59 -> 1', first && first.time === '07:00' && first.minutesUntil === 1, first);
}

// Backwards-compatible helper still returns [bool, string[]]
{
  const [found, times] = getNextTime('1100', 'G1');
  assert('getNextTime shape', typeof found === 'boolean' && Array.isArray(times), { found, times });
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
