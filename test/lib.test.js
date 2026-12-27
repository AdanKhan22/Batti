import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as L from '../public/lib.js';

const { feeders } = JSON.parse(fs.readFileSync(new URL('../public/feeders.json', import.meta.url)));
const index = L.indexFeeders(feeders);
const day = (o) => Array.from({ length: 24 }, (_, h) => o[h] ?? 0);
const at = (hour, minute = 0, date = '2026-12-27') => ({ hour, minute, date });

test('the feeder list is complete and well formed', () => {
  assert.ok(feeders.length > 4000);
  assert.equal(new Set(feeders.map((f) => f[0])).size, feeders.length);
  for (const f of feeders) { assert.match(f[0], /^\d{6}$/); assert.ok(f[1], f[0]); assert.ok(L.COMPANIES[f[4]]); }
});

test('people can find their area', () => {
  const top = (q) => L.search(index, q).slice(0, 10).map((f) => `${f.name} ${f.office} ${f.grid}`.toLowerCase());
  assert.ok(top('Gulberg').some((s) => s.includes('gulberg')));
  assert.ok(top('model town').every((s) => s.includes('model') && s.includes('town')));
  assert.ok(top('gulburg').some((s) => s.includes('gulberg')), 'one wrong letter still works');
  assert.ok(top('گلبرگ').some((s) => s.includes('gulberg')), 'Urdu works for common names');
  assert.ok(top('defence').length && top('defence').every((s) => /dha|defen/.test(s)));
  assert.ok(top('I-8').some((s) => s.includes('i-8')));
  assert.equal(L.search(index, '19115')[0].name, 'Children Library');
  assert.deepEqual(L.search(index, 'zzqqxx'), []);
  assert.deepEqual(L.search(index, ''), []);
});

test('typed text is read as a code, bill number or area', () => {
  assert.deepEqual(L.readInput('812'), { kind: 'code', value: '000812' });
  assert.equal(L.readInput('12 34567 8901234 U').kind, 'bill');
  assert.equal(L.readInput('1234567').kind, 'badNumber');
  assert.equal(L.readInput(' Johar Town ').value, 'Johar Town');
});

test('time is Pakistan time', () => {
  assert.deepEqual(L.pakistanNow(Date.UTC(2026, 11, 26, 19, 30)), at(0, 30));
  assert.equal(L.readDate('7 Jan 2027'), '2027-01-07');
  assert.equal(L.readDate('nonsense'), null);
});

test('portal replies are checked before use', () => {
  const ok = L.readSchedule({ success: true, feeder_code: '000812', date_display: '27 Dec 2026', today_actual: day({ 15: 1, 16: '54', 20: 999, 21: -4 }), today_schedule: [] });
  assert.equal(ok.actual[16], 54);
  assert.equal(ok.actual[20], 60);
  assert.equal(ok.actual[21], 0);
  assert.equal(ok.planned.length, 24);
  assert.throws(() => L.readSchedule({ success: false, message: 'Load management records not found' }), /no-records/);
  assert.throws(() => L.readSchedule({ success: true }), /bad-reply/);
  assert.throws(() => L.readSchedule(null), /no-records/);
});

test('a day is summed up from what happened and what is planned', () => {
  const d = L.readDay({ date: '2026-12-27', actual: day({ 15: 1, 16: 54, 19: 28 }), planned: day({ 18: 30, 22: 60, 23: 30 }) }, at(19, 40));
  assert.equal(d.offSoFar, 83);
  assert.deepEqual(d.cuts, [{ from: 16, to: 17, minutes: 55 }, { from: 19, to: 20, minutes: 28 }]);
  assert.deepEqual(d.coming, [{ from: 22, to: 24, minutes: 90 }]);
  assert.equal(d.offThisHour, 28);
  assert.equal(d.hours[18].when, 'past');
  assert.equal(d.hours[19].when, 'now');
  assert.equal(d.hours[20].when, 'later');
});

test('a cut that spills a minute into the next hour stays one cut', () => {
  assert.deepEqual(L.stretches(day({ 0: 3, 1: 59, 2: 1, 3: 58, 4: 1 })), [{ from: 1, to: 2, minutes: 60 }, { from: 3, to: 4, minutes: 59 }]);
  assert.deepEqual(L.stretches(day({ 9: 3 })), [{ from: 9, to: 10, minutes: 3 }], 'a short trip on its own still counts');
  assert.deepEqual(L.stretches(day({ 5: 60, 6: 60, 7: 20 })), [{ from: 5, to: 8, minutes: 140 }]);
});

test('names in capitals become readable', () => {
  assert.equal(L.tidyName('132 KV  JOHAR TOWN'), 'Johar Town');
  assert.equal(L.tidyName('DHA PHASE-V'), 'DHA Phase-V');
});

test('it says when the official plan was wrong', () => {
  const run = (actual, planned, h = 21) => L.readDay({ date: '2026-12-27', actual: day(actual), planned: day(planned) }, at(h)).trust;
  assert.equal(run({}, { 1: 60, 2: 60, 3: 60 }), 'fewer');
  assert.equal(run({ 16: 54, 19: 28 }, {}), 'more');
  assert.equal(run({ 1: 58, 5: 60 }, { 1: 60, 5: 60 }), 'ok');
  assert.equal(run({}, {}), 'ok');
  assert.equal(run({}, { 22: 60, 23: 60 }), 'ok', 'later hours are not judged yet');
});

test('a saved copy from another day has no current hour', () => {
  const d = L.readDay({ date: '2026-12-26', actual: day({ 3: 60 }), planned: day({ 23: 60 }) }, at(10));
  assert.equal(d.hour, 24);
  assert.deepEqual(d.coming, []);
  assert.ok(d.hours.every((h) => h.when === 'past'));
});

test('portal search rows without a code are dropped', () => {
  const rows = L.readPortalRows([['', '-', '-', 'SOWAN', 'IESCO'], ['No feeders found'], ['085319', 'Johar  Colony', '-', '132 KV Nishatabad FSD', 'FESCO']]);
  assert.deepEqual(rows, [{ code: '085319', name: 'Johar Colony', office: '', grid: 'Nishatabad FSD', company: 'FESCO' }]);
});
