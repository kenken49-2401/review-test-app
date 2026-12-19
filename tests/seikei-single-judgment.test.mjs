import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareChoiceSections,choosePractice,seikeiDisplayedQuestion} from '../seikei-choice.mjs';
import {splitIndependentStatements} from '../seikei-independent-statements.mjs';
import {applyLawReview} from '../seikei-law-review.mjs';
import {refineSeikeiTopics} from '../seikei-topic-catalog.mjs';
import {mergePractice} from '../seikei-importance.mjs';

const data=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const bank=data('politics-economics-choice-practice.json');
const variants=data('politics-economics-choice-variants.json');
const sections=mergePractice(refineSeikeiTopics(splitIndependentStatements(applyLawReview(prepareChoiceSections(bank.sections,variants)))));
const questions=sections.flatMap(s=>s.questions);
const relevant=questions.filter(q=>q.choicePractice.id==='s-center-seikei-2019-follow-q14');

test('all active yes/no presentations contain no secondary original question',()=>{
 let original=0,alt=0;
 for(const q of questions)for(const alternate of q.choiceVariant?[false,true]:[false]){
  const shownQuestion=choosePractice(q,alternate);
  const before=JSON.stringify(shownQuestion);
  const presented=seikeiDisplayedQuestion(shownQuestion);
  if(!presented.trueFalse)continue;
  if(alternate)alt++;else original++;
  assert.ok(!presented.reference,q.id);
  assert.doesNotMatch(presented.context, /[か][。？?](?:[（(][^）)]+[）)])?(?:$|\n)/u,q.id);
  assert.equal(JSON.stringify(shownQuestion),before,q.id);
 }
 assert.ok(original>=2000 && alt>=2000);
 console.log(original+' originals and '+alt+' alternates checked');
});

test('business restructuring original and variant have one graded proposition',()=>{
 assert.equal(relevant.length,4);
 for(const q of relevant){
  const plain=seikeiDisplayedQuestion(q),v=seikeiDisplayedQuestion(choosePractice(q,true));
  assert.match(plain.statement,/A社が.*ことは、自社の事業分野を増やす再編（多角化）に当たる。/u);
  assert.match(plain.context,/基幹事業/);
  assert.equal(v.context,'');
  assert.equal(v.statement,q.choiceVariant.prompt);
  assert.equal(q.answer,q.choicePractice.index===4?0:1);
 }
});

test('actual scenarios and substantive time or subject qualifiers survive potential removal of old question',()=>{
 const d=q=>seikeiDisplayedQuestion(choosePractice(q,true));
 const game=questions.find(q=>q.choicePractice.id==='s-center-seikei-2016-main-q20'&&q.choiceVariant);
 assert.match(d(game).context,/10点.*5点/u);
 assert.match(d(game).context,/1点.*15点/u);
 const flow=questions.find(q=>q.choicePractice.id==='s-center-seikei-2012-follow-q11');
 assert.match(seikeiDisplayedQuestion(flow).context,/AはX→Y、Bは政府→Y/u);
 const date=questions.find(q=>q.choicePractice.id==='s-center-seikei-2018-follow-q11'&&q.choiceVariant);
 assert.match(d(date).context,/2018年/u);
 const kal=questions.find(q=>q.id==='s-center-seikei-2014-follow-q14-tf-3');
 assert.match(d(kal).context,/京都議定書/u);
 const nord=questions.find(q=>q.id==='s-center-seikei-2014-follow-q17-tf-2');
 assert.match(seikeiDisplayedQuestion(nord).context,/繊維産業の機械化/u);
});
