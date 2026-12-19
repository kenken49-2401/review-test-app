import {test} from 'node:test';
import assert from 'node:assert/strict';
import {choiceDisplayOrder} from '../choice-display-order.mjs';

test('economist B uses display indices without altering the stored answer', () => {
  const choices=Object.freeze(['イ','ウ','ア']);
  const order=choiceDisplayOrder(choices);
  assert.deepEqual(order,[2,0,1]);
  assert.deepEqual(order.map(i=>choices[i]),['ア','イ','ウ']);
  assert.equal(order[0],2);
  assert.equal(order[1],0);
});

test('explicit alphabetic, kana and circled labels sort across presentation styles', () => {
  assert.deepEqual(choiceDisplayOrder(['C','Ａ','B']),[1,2,0]);
  assert.deepEqual(choiceDisplayOrder(['x','z','y']),[0,2,1]);
  assert.deepEqual(choiceDisplayOrder(['（ウ）三','【ア】一','[イ] 二']),[1,2,0]);
  assert.deepEqual(choiceDisplayOrder(['③第三','①第一','②第二']),[1,2,0]);
  assert.deepEqual(choiceDisplayOrder(['fourth','second','first'],['D','B','A']),[2,1,0]);
});

test('unlabeled choices, ○×, mixed or repeated labels keep the input order', () => {
  for(const values of [
    ['rice','wheat','corn'], ['× 誤り','○ 正しい'], ['B型','A型','C型'],
    ['ウ','B','ア'], ['ウ：1','ア：2','ｳ：3'], ['ア→イ→ウ','ウ→ア→イ','イ→ウ→ア'],
    ['C₂H₆','H₂','O₂'], ['2.5％','1.5％','1.0％']
  ]) assert.deepEqual(choiceDisplayOrder(values),values.map((_,i)=>i));
});
