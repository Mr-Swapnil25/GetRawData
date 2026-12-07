import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { builtInSpecs, builtInTasks, MAX_SPEC_BYTES, parseSpec } from '../src/tasks.ts';

function readExample(file) {
  return JSON.parse(readFileSync(new URL('../public/examples/' + file, import.meta.url), 'utf8'));
}
function parse(value) { return parseSpec(JSON.stringify(value)); }
function change(file, update) {
  const value = readExample(file);
  update(value, value.tasks[0], value.tasks[0].profiles[0]);
  return () => parse(value);
}
const practice = 'practice-v1.json';
const strict = 'strict-v1.json';

test('installed catalogue and import share the same contract and IDs', () => {
  const { tasks, canonical, id } = parse(readExample(practice));
  assert.deepEqual(tasks.map(t => t.title), ['Precision assembly', 'Textile handling']);
  assert.deepEqual(tasks, builtInTasks.filter(t => t.mode === 'practice'));
  assert.deepEqual(tasks[1].qualification, {minMs: 3000, maxMs: 10000});
  assert.equal(tasks[0].qualification, null);
  assert.equal(tasks[0].compensation, 'Unpaid practice');
  assert.equal(tasks[0].profiles[1].width, 640);
  assert.equal(builtInSpecs[0].canonical, canonical);
  assert.equal(builtInSpecs[0].id, id);
});

test('strict production and qualification retain the strict timing gate and terms', () => {
  const result = parse(readExample(strict)).tasks[0];
  assert.equal(result.mode, 'strict');
  assert.equal(result.minMs, 30_000);
  assert.deepEqual(result.qualification, {minMs: 10_000, maxMs: 20_000});
  assert.match(result.sensorSummary, /100 Hz.*10 ms/);
  assert.equal(result.compensation, 'INR 100.00 per approved production recording');
  assert.throws(change(strict, (_, t) => {delete t.imu;}), /\/tasks\/0\/imu.*fold-towel/);
});

test('revision key is stable and canonical equality ignores object order only', () => {
  const v = readExample(practice);
  const original = parse(v);
  const reversed = Object.fromEntries(Object.entries(v).reverse());
  assert.deepEqual(parse(reversed), original);
  v.tasks[0].profiles.reverse();
  const changedProfiles = parse(v);
  assert.equal(changedProfiles.id, original.id);
  assert.notEqual(changedProfiles.canonical, original.canonical);
  v.revision += 1;
  assert.notEqual(parse(v).tasks[0].id, original.tasks[0].id);
  v.tasks[0].key = '__proto__';
  assert.equal(parse(v).tasks[0].key, '__proto__');
});

test('import diagnostics identify invalid fields and task keys', () => {
  assert.throws(() => parseSpec('{'), /invalid JSON/);
  assert.throws(() => parseSpec(' '.repeat(MAX_SPEC_BYTES + 1)), /128 KiB/);
  assert.throws(change(practice, v => { v.schemaVersion = 42; }), /\/schemaVersion/);
  assert.throws(change(practice, (_, t) => { t.pay = '100'; }), /\/tasks\/0\/pay.*precision-assembly/);
  assert.throws(change(practice, v => { v.tasks[1].key = v.tasks[0].key; }), /\/tasks\/1\/key.*duplicate/);
  assert.throws(change(practice, (_, t) => { t.profiles[1].id = t.profiles[0].id; }), /\/profiles\/1\/id/);
  assert.throws(change(practice, (_, t) => { t.duration.minMs = 30_001; }), /\/duration\/maxMs/);
  assert.throws(change(practice, (_, t) => { t.duration.maxMs = 60_001; }), /\/duration\/maxMs/);
  assert.throws(change(practice, (_, t) => { t.title = '😀'.repeat(41); }), /UTF-8/);
  assert.throws(change(practice, (_, t) => { t.reviewRubric = ['unregistered']; }), /reviewRubric/);
  assert.throws(change(practice, (_, t) => { t.countries = ['ZZ']; }), /countries/);
  assert.throws(change(practice, (_, t, p) => { p.orientation = 'portrait'; }), /orientation/);
  assert.throws(change(practice, (_, t, p) => { p.mimeTypes = ['audio/webm']; }), /mimeTypes/);
  const absent = readExample(practice);
  delete absent.tasks[1].qualification;
  assert.equal(parse(absent).tasks[1].qualification, null);
});

test('strict cross-field validation and monetary precision', () => {
  assert.throws(change(strict, (_, t) => { t.qualification.minDurationMs = 20_001; }), /qualification\/maxDurationMs/);
  assert.throws(change(strict, (_, t, p) => { p.fpsTarget = 45; }), /fpsTarget/);
  assert.throws(change(strict, (_, t, p) => { p.displayWidth = 320; }), /displayWidth/);
  assert.throws(change(strict, (_, t) => { t.imu.minHzPerStream = 101; }), /minHzPerStream/);
  assert.throws(change(strict, (_, t) => { t.imu.streams = ['accelerometer', 'accelerometer']; }), /streams/);
  assert.throws(change(strict, (_, t) => { t.compensation.minorUnits = 2 ** 53; }), /minorUnits/);
  assert.throws(change(strict, (_, t) => { t.compensation.currency = 'ZZZ'; }), /currency/);
  const edge = readExample(strict);
  edge.tasks[0].compensation = {currency: 'KWD', minorUnits: Number.MAX_SAFE_INTEGER, basis: 'approved_production_recording'};
  assert.match(parse(edge).tasks[0].compensation, /KWD 9007199254740\.991/);
});
