// Optional full-round history, independent of the per-question totals file.
// Both the append-only index and completed rounds use the existing encrypted envelope.
import { decryptHistory, encryptHistory } from './github-sync.mjs?v=8';
const repository = 'https://api.github.com/repos/kenken49-2401/review-test-app';
const branch = 'study-history';
const indexPath = 'practice-rounds/index.json';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const toBytes = encoded => Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
function toBase64(text) {
  const bytes = encoder.encode(text);
  const chunks = [];
  for (let i = 0; i < bytes.length; i += 8192) chunks.push(String.fromCharCode(...bytes.subarray(i, i+8192)));
  return btoa(chunks.join(''));
}
const roundPath = id => 'practice-rounds/' + id + '.json';

export async function syncRounds(settings, store, isActive = () => true) {
  const headers = { Authorization: 'Bearer ' + settings.token, Accept: 'application/vnd.github+json' };
  const endpoint = path => repository + '/contents/' + path;

  async function read(path) {
    const response = await fetch(endpoint(path) + '?ref=' + branch, { headers, cache: 'no-store' });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('演習履歴を取得できません（' + response.status + '）。');
    let file = await response.json();
    const sha = file.sha;
    if (!file.content && file.encoding === 'none' && /^[0-9a-f]{40}$/i.test(sha)) {
      const blob = await fetch(repository + '/git/blobs/' + sha, { headers, cache: 'no-store' });
      if (!blob.ok) throw new Error('演習履歴を取得できません（' + blob.status + '）。');
      file = await blob.json();
    }
    if (file.encoding !== 'base64' || !file.content) throw new Error('演習履歴の形式が違います。');
    const raw = JSON.parse(decoder.decode(toBytes(file.content)));
    const data = await decryptHistory(raw, settings.recoveryKey);
    return { sha, data };
  }

  async function write(path, payload, sha) {
    const encrypted = await encryptHistory({ version: 1, paper: {}, devices: {}, ...payload }, settings.recoveryKey);
    if (!isActive()) throw new Error('演習結果の接続が変更されました。');
    return fetch(endpoint(path), {
      method: 'PUT',
      headers: {...headers, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        branch, sha, message: 'Sync encrypted practice archive',
        content: toBase64(JSON.stringify(encrypted) + '\n'),
      }),
    });
  }

  const local = new Set((await store.listRounds()).map(row => row.id).filter(id => uuid.test(id)));
  const uploaded = new Set();
  let downloads = 0;
  for (let tries = 0; tries < 5; tries++) {
    if (!isActive()) return false;
    const prior = await read(indexPath);
    const remote = prior ? prior.data.roundIds : [];
    if (!Array.isArray(remote) || remote.some(id => !uuid.test(id))) throw new Error('演習結果の一覧の形式が違います。');
    const ids = new Set(remote);
    // Add files before their references. If two devices already have the same UUID,
    // neither replaces the other copy; verify that a conflicted create exists.
    for (const id of local) {
      if (ids.has(id) || uploaded.has(id)) continue;
      const full = await store.readRound(id);
      if (!full) continue;
      const {items, ...meta} = full;
      const reply = await write(roundPath(id), { round: { meta, items } });
      if (!reply.ok) {
        const existing = [409, 422].includes(reply.status) ? await read(roundPath(id)) : null;
        if (existing?.data.round?.meta?.id !== id) throw new Error('演習結果を保存できません（' + reply.status + '）。');
      }
      uploaded.add(id);
    }
    const added = [...uploaded].filter(id => !ids.has(id));
    if (added.length) {
      const response = await write(indexPath, { roundIds: [...ids, ...added] }, prior?.sha);
      if ([409, 422].includes(response.status)) continue;
      if (!response.ok) throw new Error('演習結果の一覧を保存できません（' + response.status + '）。');
    }
    for (const id of ids) {
      if (!isActive()) return false;
      if (local.has(id)) continue;
      const { round } = (await read(roundPath(id)))?.data ?? {};
      if (round?.meta?.id !== id || !Array.isArray(round.items)) throw new Error('同期した演習結果を読み込めません。');
      if (!isActive()) return false;
      await store.saveRoundIfMissing(round.meta, round.items);
      local.add(id);
      downloads++;
    }
    return { uploaded: uploaded.size, downloads };
  }
  throw new Error('端末間で演習結果の同期が重なりました。もう一度同期してください。');
}
