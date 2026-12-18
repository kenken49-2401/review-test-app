import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareChoiceSections} from '../seikei-choice.mjs';
import {applyLawReview} from '../seikei-law-review.mjs';
import {splitIndependentStatements} from '../seikei-independent-statements.mjs';
import {refineSeikeiTopics} from '../seikei-topic-catalog.mjs';
const get=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const original=splitIndependentStatements(applyLawReview(prepareChoiceSections(get('politics-economics-choice-practice.json').sections,get('politics-economics-choice-variants.json'),get('politics-economics-review-refs.json'))));
const refined=refineSeikeiTopics(original);
const a=original.flatMap(s=>s.questions),b=refined.flatMap(s=>s.questions);
assert.equal(original.length,22);assert.equal(refined.length,38);
assert.equal(a.length,2394);assert.equal(b.length,a.length);
assert.equal(new Set(b.map(q=>q.id)).size,a.length);
assert.equal(new Set(refined.map(s=>s.id)).size,refined.length);
const index=new Map(b.map(q=>[q.id,q]));
for(const q of a)assert.equal(index.get(q.id),q);
const ids=title=>refined.find(s=>s.title===title).questions.map(q=>q.id);
const foreign=ids('外国の政治制度・各国比較'),party=ids('日本の政党史・政権交代');
assert.equal(foreign.length,45);assert.equal(party.length,31);
for(const id of ['2019-main-q17-tf-1','2012-main-q37-tf-2','2014-follow-q32-tf-3','2020-main-q30-tf-1'])
  assert(foreign.includes('s-center-seikei-'+id),id);
for(const id of ['2011-main-q13-tf-2','2016-main-q13-tf-1','2012-follow-q31-tf-3','2017-main-q24-tf-4'])
  assert(party.includes('s-center-seikei-'+id),id);
const special=original.filter(s=>s.id.includes('pol-democracy'));
assert.equal(refineSeikeiTopics(special).flatMap(s=>s.questions).length,special[0].questions.length);
console.log('22→38, all 2394 question objects retained; foreign 45, historical parties 31');
