import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {applyVerifiedEditorialAlternates,alternateCorrections,applyVerifiedWorkbookTranscription,upgradePendingEditorialPicks} from '../seikei-verified-editorial.mjs';
const dir=process.argv[2]??new URL('..',import.meta.url).pathname;
const from=async p=>import(pathToFileURL(resolve(dir,p)).href);
const load=f=>JSON.parse(fs.readFileSync(resolve(dir,f),'utf8'));
const {prepareChoiceSections,choosePractice,seikeiDisplayedQuestion}=await from('seikei-choice.mjs');
const {applyLawReview}=await from('seikei-law-review.mjs');
const {splitIndependentStatements}=await from('seikei-independent-statements.mjs');
const {refineSeikeiTopics}=await from('seikei-topic-catalog.mjs');
const {mergePractice}=await from('seikei-importance.mjs');
const matches={};
function materialize(s){
 const raw=mergePractice(refineSeikeiTopics(splitIndependentStatements(s)));
 return new Map(raw.flatMap(section=>section.questions.map(q=>[q.id,q])));
}
const origin=prepareChoiceSections(load('politics-economics-choice-practice.json').sections,load('politics-economics-choice-variants.json'),load('politics-economics-review-refs.json'));
const registry=new Map([...origin,...splitIndependentStatements(origin)].flatMap(s=>s.questions.map(q=>[q.id,q])));
const law=applyLawReview(origin), old=materialize(law), editorial=applyVerifiedEditorialAlternates(law), fresh=materialize(editorial);
assert.equal(fresh.size,old.size);
assert.deepEqual([...fresh.keys()],[...old.keys()]);
for(const [id,before] of old){
 const after=fresh.get(id), patch=alternateCorrections[id];
 if(!patch){assert.deepEqual(after,before);continue;}
 const {choiceVariant,...base}=after;
 const {choiceVariant:oldAlt,...oldBase}=before;
 assert.deepEqual(base,oldBase);
 assert.equal(choiceVariant.answer,oldAlt.answer);
 assert.equal(choiceVariant.base,oldAlt.base);
 assert.equal(oldAlt.prompt,patch.before);
 assert.equal(choiceVariant.prompt,patch.prompt);
 assert.equal(choiceVariant.explanation,patch.explanation);
 const display=seikeiDisplayedQuestion(choosePractice(after,true));
 assert.equal(display.statement,patch.prompt);
 assert.equal(display.trueFalse,true);
 assert.ok(display.context.includes(id.includes('2020')?'ウェーバー':id.includes('2018')?'エ10／50／40':'国際政治'));
 if(id.includes('2020')){
  const concept={'1':'伝統的支配','3':'カリスマ的支配','4':'合法的支配'}[id.at(-1)];
  assert.ok(patch.explanation.startsWith('正しくは'+concept));
 }else if(id.includes('2018')){
  const counts=[10,50,40];
  assert.equal(Math.max(...counts),50);
  assert.equal(counts[2]/Math.max(...counts),.8);
  assert.equal(counts[0]/Math.max(...counts),.2);
  assert.ok(display.statement.includes('C党候補'));
 }
 // Replay restoreSeikei lookup: current doesn't match old stored prompt, original registry must.
 const stored=[id,oldAlt.prompt];
 let replay=fresh.get(stored[0]);
 if(!replay||(stored[1]!==null&&replay.choiceVariant?.prompt!==stored[1]))replay=registry.get(stored[0]);
 assert.equal(choosePractice(replay,true).prompt,stored[1]);
 matches[id]={answer:choiceVariant.answer,display};
}
assert.equal(Object.keys(matches).length,5);
const changedGuard=applyVerifiedEditorialAlternates([{questions:[{
 ...old.get(Object.keys(alternateCorrections)[0]),
 choiceVariant:{...old.get(Object.keys(alternateCorrections)[0]).choiceVariant, base:'not-it'},
}]}])[0].questions[0];
assert.equal(changedGuard.choiceVariant.prompt,alternateCorrections[changedGuard.id].before);
const priorBank=load('politics-economics.json').sections;
const newBank=applyVerifiedWorkbookTranscription(priorBank);
const flat=sections=>sections.flatMap(s=>s.questions);
const freshWorkbook=flat(newBank);
for (const [i,oldQ] of flat(priorBank).entries()){
 const q=freshWorkbook[i];
 assert.equal(q.id,oldQ.id);
 assert.equal(q.answer,oldQ.answer);
 if(q===oldQ)continue;
 assert.ok(['s-workbook-261204-theme-20-q11','s-workbook-261204-theme-35-q6','s-workbook-261204-theme-47-q2'].includes(q.id));
}
const id='s-center-seikei-2010-main-q11-tf-3',before=alternateCorrections[id].before;
const d={picks:[[id,before],[id,before]], pos:0, answers:[[0,1]],outcomes:[[0,true]]};
const migrated=upgradePendingEditorialPicks(d,fresh);
assert.deepEqual(migrated.picks,[[id,before],[id,alternateCorrections[id].prompt]]);
assert.deepEqual(migrated.answers,d.answers);
assert.deepEqual(migrated.outcomes,d.outcomes);
assert.equal(upgradePendingEditorialPicks({...d,endedAt:1},fresh).picks,d.picks);

assert.deepEqual(upgradePendingEditorialPicks({picks:[[id,before]],pos:0},fresh).picks,[[id,alternateCorrections[id].prompt]]);
