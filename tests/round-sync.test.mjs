import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { syncRounds } from '../round-sync.mjs';

const recoveryKey = Buffer.alloc(32, 9).toString('base64url');
const settings = { token: 'synthetic', recoveryKey };
const one = 'cccc0000-0000-4000-a000-000000000001';
const two = 'cccc0000-0000-4000-a000-000000000002';
const three = 'cccc0000-0000-4000-a000-000000000003';
const index = 'practice-rounds/index.json';
const files = new Map();
const writes = [];
let conflicts = 0;
let reads = 0;

const archive = id => ({ id, title: 'Test round', subject: 'physics', total: 1, items: [{ draft: 'Private answer', outcome: false }] });
function store(...seed) {
  const rounds = new Map(seed.map(row => [row.id,row]));
  return {
    rounds,
    listRounds: async () => [...rounds.values()].map(({items,...rest}) => rest),
    readRound: async id => rounds.get(id),
    saveRoundIfMissing: async (meta,items) => { if (!rounds.has(meta.id)) rounds.set(meta.id,{...meta,items}); },
  };
}
function reply(body,status=200) { return Response.json(body,{status}); }
globalThis.fetch = async (address, opts) => {
  const url = new URL(address);
  assert.equal(url.host, 'api.github.com');
  if (url.pathname.includes('/git/blobs/')) {
    reads++;
    return reply([...files.values()].find(x => x.sha === url.pathname.split('/').pop()));
  }
  const path = url.pathname.split('/contents/').pop();
  const file = files.get(path);
  if (opts.method !== 'PUT') {
    if (file && path !== index) return reply({ ...file, encoding:'none', content:'' });
    return file ? reply(file) : reply({},404);
  }
  const body = JSON.parse(opts.body);
  assert.equal(body.branch,'study-history');
  if (body.sha !== file?.sha) { conflicts++; return reply({},409); }
  const content = Buffer.from(body.content,'base64');
  assert.deepEqual(Object.keys(JSON.parse(content)),['version','nonce','data']);
  assert(!content.includes('Private answer') && !content.includes('Test round'));
  const sha = createHash('sha1').update(content).digest('hex');
  files.set(path,{sha,encoding:'base64',content:body.content});
  writes.push(path);
  return reply({});
};

const a = store(archive(one));
const b = store(archive(two));
await Promise.all([syncRounds(settings,a), syncRounds(settings,b)]);
await syncRounds(settings,a);
await syncRounds(settings,b);
assert(conflicts >= 1);
assert.deepEqual(a.rounds.get(two),archive(two));
assert.deepEqual(b.rounds.get(one),archive(one));
assert(reads >= 2, 'oversized contents use git blob fallback');
const pre = [...writes];
await syncRounds(settings,a);
await syncRounds(settings,b);
assert.deepEqual(writes,pre,'synced history is not rewritten');
assert.equal(await syncRounds(settings,store(archive(three)),()=>false),false);
assert(!files.has('practice-rounds/'+three+'.json'));
const existing = { ...archive(one), title: 'Local title' };
const c = store(existing);
await syncRounds(settings,c);
assert.deepEqual(c.rounds.get(one),existing,'remote must not replace local archived detail');
await assert.rejects(syncRounds({ ...settings, recoveryKey: Buffer.alloc(32,8).toString('base64url') }, c), /復号/);
assert.deepEqual(writes,pre,'wrong keys and local collisions cannot rewrite existing content');
console.log('Archive cross-device merge, CAS, idempotence, large blobs, cancellation, preserved local data, wrong key passed');
