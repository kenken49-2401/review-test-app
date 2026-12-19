import { mergeDays } from './daily.mjs?v=1';
const api = 'https://api.github.com/repos/kenken49-2401/review-test-app/contents/history.json';
const branch = 'study-history';
const configKey = 'review-test-app:github-session:v1';
const deviceKey = 'review-test-app:device:v1';
const cacheKey = 'review-test-app:remote-history:v1';
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function encode(bytes) {
  return btoa(Array.from(bytes, value => String.fromCharCode(value)).join(''));
}

function decode(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

async function encryptionKey(recoveryKey) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(recoveryKey)) {
    throw new Error('復号キーの形式を確認してください。');
  }
  return crypto.subtle.importKey('raw', decode(recoveryKey.replaceAll('-', '+').replaceAll('_', '/') + '='),
    'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function encryptHistory(history, recoveryKey) {
  const key = await encryptionKey(recoveryKey);
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, encoder.encode(JSON.stringify(history)));
  return { version: 1, nonce: encode(nonce), data: encode(new Uint8Array(data)) };
}

export async function decryptHistory(file, recoveryKey) {
  const key = await encryptionKey(recoveryKey);
  let history;
  try {
    if (file.version !== 1) throw new Error();
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(file.nonce) }, key, decode(file.data));
    history = JSON.parse(decoder.decode(plain));
  } catch {
    throw new Error('成績を復号できません。復号キーを確認してください。');
  }
  if (history.version !== 1 || !history.paper || !history.devices) {
    throw new Error('GitHubの成績ファイルの形式が違います。');
  }
  return history;
}

export function currentDevice() {
  const current = localStorage.getItem(deviceKey);
  if (current) return current;
  const id = crypto.randomUUID();
  localStorage.setItem(deviceKey, id);
  return id;
}

export function syncSettings() {
  try {
    return JSON.parse(sessionStorage.getItem(configKey) || 'null');
  } catch {
    return null;
  }
}

export function saveSyncSettings(settings) {
  if (settings) sessionStorage.setItem(configKey, JSON.stringify(settings));
  else sessionStorage.removeItem(configKey);
}

export function cachedHistory() {
  return JSON.parse(localStorage.getItem(cacheKey) || 'null');
}

export function cacheHistory(snapshot) {
  localStorage.setItem(cacheKey, JSON.stringify(snapshot));
}

function paperIncluded(local, paper) {
  return Array.isArray(local.__paperImports) && local.__paperImports.includes(paper.id);
}

export function deviceHistory(local, paper) {
  const subtractPaper = paperIncluded(local, paper);
  const results = {};
  for (const [id, entry] of Object.entries(local)) {
    // Question IDs are opaque; new banks need not share a prefix. Ignore metadata,
    // but preserve every valid question-history record across local and remote views.
    if (id.startsWith('__') || !Number.isInteger(entry?.attempts) || entry.attempts < 1
        || !Number.isInteger(entry?.correct) || entry.correct < 0 || entry.correct > entry.attempts) continue;
    const paperEntry = subtractPaper && paper.results[id];
    const attempts = entry.attempts - Number(Boolean(paperEntry));
    if (attempts > 0) {
      results[id] = {
        attempts,
        correct: entry.correct - (paperEntry ? paperEntry.correct : 0),
        lastCorrect: entry.lastCorrect,
        lastAt: entry.lastAt ?? 1,
        ...(entry.days && { days: entry.days }),
        ...(entry.review && { review: entry.review }),
      };
    }
  }
  return results;
}

// A local snapshot is a cumulative contribution, not an independent copy of
// its already uploaded history. Preserve more complete server records.
export function mergeDeviceContribution(stored = {}, local = {}) {
  const out = { ...stored };
  for (const [id, entry] of Object.entries(local)) {
    const prior = Object.hasOwn(stored, id) ? stored[id] : null;
    if (!prior) { Object.defineProperty(out, id, {value:entry, enumerable:true, writable:true, configurable:true}); continue; }
    const newer = entry.attempts > prior.attempts ||
      (entry.attempts === prior.attempts && (entry.lastAt ?? 0) > (prior.lastAt ?? 0)) ? entry : prior;
    const review = (entry.review?.at ?? -1) > (prior.review?.at ?? -1) ? entry.review : prior.review;
    out[id] = { ...newer, ...(review && {review}) };
  }
  return out;
}

export function combinedHistory(local, remote, id) {
  if (!remote) return local;
  const results = {};
  const contributions = [remote.paper.results,
    ...Object.entries(remote.devices).filter(([device]) => device !== id).map(([, records]) => records),
    mergeDeviceContribution(remote.devices[id], deviceHistory(local, remote.paper))];
  for (const contribution of contributions) {
    for (const [question, entry] of Object.entries(contribution)) {
      const previous = results[question];
      const latest = !previous || (entry.lastAt ?? 0) >= (previous.lastAt ?? 0) ? entry : previous;
      const review = (entry.review?.at ?? 0) >= (previous?.review?.at ?? 0)
        ? entry.review
        : previous.review;
      results[question] = {
        attempts: (previous?.attempts ?? 0) + entry.attempts,
        correct: (previous?.correct ?? 0) + entry.correct,
        lastCorrect: latest.lastCorrect,
        lastAt: latest.lastAt ?? 0,
        ...((entry.days || previous?.days) && { days: mergeDays(previous?.days, entry.days) }),
        ...(review && { review }),
      };
    }
  }
  return results;
}

export async function syncHistory(settings, id, getLocal) {
  const headers = {
    Authorization: 'Bearer ' + settings.token,
    Accept: 'application/vnd.github+json',
  };
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(api + '?ref=' + branch, { headers, cache: 'no-store' });
    if (!response.ok) throw new Error('GitHubから成績を取得できません（' + response.status + '）。');
    const file = await response.json();
    const raw = JSON.parse(decoder.decode(decode(file.content)));
    const snapshot = await decryptHistory(raw, settings.recoveryKey);
    const mine = mergeDeviceContribution(snapshot.devices[id], deviceHistory(getLocal(), snapshot.paper));
    if (JSON.stringify(snapshot.devices[id] ?? {}) === JSON.stringify(mine)) return snapshot;
    snapshot.devices[id] = mine;
    const encrypted = await encryptHistory(snapshot, settings.recoveryKey);
    const written = await fetch(api, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Sync encrypted review history',
        branch,
        sha: file.sha,
        content: encode(encoder.encode(JSON.stringify(encrypted) + '\n')),
      }),
    });
    if (written.ok) return snapshot;
    if (written.status !== 409) throw new Error('GitHubに成績を保存できません（' + written.status + '）。');
  }
  throw new Error('別の端末の同期と重なりました。もう一度同期してください。');
}
