import assert from 'node:assert/strict';
import sets from '../structure-sets.mjs';
import { equivalent, formula, ringGraph } from '../structure.mjs';

const qs = sets.flatMap(s => s.questions);
assert.equal(new Set(qs.map(q => q.id)).size, 30);
for (const q of qs) {
  const g = q.structure;
  assert.equal(formula(g),q.prompt.split('　')[0]);
  const n = g.atoms.length;
  assert(equivalent({atoms:[...g.atoms].reverse(), bonds:g.bonds.map(([a,b,k]) => [n-1-b,n-1-a,k])},g));
  assert(!equivalent(-1,g));
  for (const other of qs) if (q !== other) assert(!equivalent(g,other.structure),q.id);
}
const ring = ringGraph(6,true);
assert(equivalent(ring,{...ring, bonds:ring.bonds.map(([a,b,k])=>[a,b,3-k])}));
console.log('PASS: 30 distinct graphs, formulas, reversed order, benzene and skipped answers');
