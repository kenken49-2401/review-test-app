import assert from 'node:assert/strict';
import { dayKey, addDay, summarizeDays } from '../daily.mjs';
import { combinedHistory, deviceHistory } from '../github-sync.mjs';
const d = dayKey(new Date(2026, 0, 2, 0, 1));
assert.equal(d, '2026-01-02');
const days = {};
addDay(days, d, [1, 1, 2100]);
addDay(days, d, [1, 0, 2900]);
const local = { s1: { days, attempts: 2, correct: 1, lastAt: 5, lastCorrect: false } };
const paper = { id: 'paper', results: { s2: { attempts: 1, correct: 1 } } };
const mine = deviceHistory(local, paper);
const remote = { paper, devices: { mine, other: { s1: { ...local.s1, days: { [d]: [1,1,1000], '2026-01-01': [1,0,500] } } } } };
for (let i = 0; i < 2; i++) {
  const totals = summarizeDays(Object.values(combinedHistory(local, remote, 'mine')));
  assert.deepEqual(totals[d], { attempts: 3, correct: 2, ms: 6000, unique: 1 });
  assert.equal(totals['2026-01-01'].attempts, 1);
}
assert.deepEqual(days[d], [2,1,5000]);
const { encryptHistory, decryptHistory } = await import('../github-sync.mjs');
const key = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const snapshot = { version: 1, ...remote };
assert.deepEqual(await decryptHistory(await encryptHistory(snapshot, key), key), snapshot);
const extra = { 'q-toshin-qa-p414-001': local.s1, 'q-toshin-2410-cell-1': local.s1 };
assert.deepEqual(deviceHistory(extra, paper), extra);
