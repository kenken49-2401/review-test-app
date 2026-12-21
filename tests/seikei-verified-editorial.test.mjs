import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {applyVerifiedEditorialAlternates,alternateCorrections,applyVerifiedWorkbookTranscription,applyVerifiedBookletExplanations,bookletCorrections,isVerifiedObsoleteBooklet,upgradePendingEditorialPicks} from '../seikei-verified-editorial.mjs';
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
 if(patch.afterOriginal){assert.equal(base.explanation,oldBase.explanation+"\n\n"+patch.afterOriginal);assert.deepEqual({...base,explanation:oldBase.explanation},oldBase);}
 else assert.deepEqual(base,oldBase);
 assert.equal(choiceVariant.answer,oldAlt.answer);
 assert.equal(choiceVariant.base,oldAlt.base);
 assert.equal(oldAlt.prompt,patch.before);
 assert.equal(choiceVariant.prompt,patch.prompt);
 assert.equal(choiceVariant.explanation,patch.explanation);
 const display=seikeiDisplayedQuestion(choosePractice(after,true));
 assert.equal(display.statement,patch.prompt);
 assert.equal(display.trueFalse,true);
 assert.ok(display.context.includes(id.includes('2020')?'ウェーバー':id.includes('2018')?'エ10／50／40':id.includes('q27')?'資本金':'国際政治'));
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
assert.equal(Object.keys(matches).length,6);
const changedGuard=applyVerifiedEditorialAlternates([{questions:[{
 ...old.get(Object.keys(alternateCorrections)[0]),
 choiceVariant:{...old.get(Object.keys(alternateCorrections)[0]).choiceVariant, base:'not-it'},
}]}])[0].questions[0];
assert.equal(changedGuard.choiceVariant.prompt,alternateCorrections[changedGuard.id].before);
const priorBank=load('politics-economics.json').sections;
const newBank=applyVerifiedWorkbookTranscription(priorBank);
const flat=sections=>sections.flatMap(s=>s.questions);
const oldWorkbook=flat(priorBank),freshWorkbook=flat(newBank);
const previousIds=['s-workbook-261204-theme-20-q11','s-workbook-261204-theme-35-q6','s-workbook-261204-theme-47-q2'];
const corrections={
 's-workbook-261204-theme-37-q11':['中金利が上昇し、出し量','基準割引率および基準貸付利率','借入需要は減る'],
 's-workbook-261204-theme-50-q5':['東西ベルりン','1961年にベルリンの壁','直接戦闘には至らず'],
 's-workbook-261204-theme-51-q3':['連帯」が自由選挙で勝利','自由に争えた議席','下院全体で自由選挙を行ったわけではない'],
 's-workbook-261204-theme-27-q8':['90年代に派閥はすべて解散','1990年代のうちに自民党の派閥','2024年にも自民党は'],
 's-workbook-261204-theme-35-q3':['超過しが一致','価格が均衡価格まで上昇','この状態は超過供給'],
 's-workbook-261204-theme-36-q10':['飛んで部経済','収穫が増えるのは外部経済','第三者に便益'],
 's-workbook-261204-theme-39-q7':['「渡り」','「貸し渋り」','融資を控える'],
 's-workbook-261204-theme-40-q10':['件が変わらなければ','海外から受け取る利子や配当','第一次所得'],
 's-workbook-261204-theme-47-q11':['日本は194人口にめる','1994年に65歳以上','正しくは高齢社会'],
};
const nniId='s-photoquiz-261207-8279-q4',affected=[];
assert.equal(freshWorkbook.length,oldWorkbook.length);
for (const [i,oldQ] of oldWorkbook.entries()){
 const q=freshWorkbook[i];
 assert.equal(q.id,oldQ.id);
 assert.equal(q.answer,oldQ.answer);
 if(q===oldQ)continue;
 affected.push(q.id);
 if(q.id===nniId){
  assert.equal(oldQ.sampleAnswer,'NNP（国民純生産）');
  assert.equal(q.sampleAnswer,'NNI（国民純所得）');
  assert.equal(q.prompt,oldQ.prompt);
  assert.ok(q.explanation.startsWith(oldQ.explanation));
  assert.deepEqual({...q,sampleAnswer:oldQ.sampleAnswer,explanation:oldQ.explanation},oldQ);
  continue;
 }
 const edit=corrections[q.id];
 if(!edit){assert.ok(previousIds.includes(q.id));continue;}
 assert.ok(oldQ.prompt.includes(edit[0]),q.id+' old prompt untouched');
 assert.ok(q.prompt.includes(edit[1]),q.id+' recovered prompt');
 assert.ok(q.workbook.answerText.includes(edit[2]),q.id+' recovered reasoning');
 assert.deepEqual({...q,prompt:oldQ.prompt,workbook:{...q.workbook,answerText:oldQ.workbook.answerText}},oldQ);
}
assert.deepEqual(affected.sort(),[...previousIds,...Object.keys(corrections),nniId].sort());
const id='s-center-seikei-2010-main-q11-tf-3',before=alternateCorrections[id].before;
const d={picks:[[id,before],[id,before]], pos:0, answers:[[0,1]],outcomes:[[0,true]]};
const migrated=upgradePendingEditorialPicks(d,fresh);
assert.deepEqual(migrated.picks,[[id,before],[id,alternateCorrections[id].prompt]]);
assert.deepEqual(migrated.answers,d.answers);
assert.deepEqual(migrated.outcomes,d.outcomes);
assert.equal(upgradePendingEditorialPicks({...d,endedAt:1},fresh).picks,d.picks);

assert.deepEqual(upgradePendingEditorialPicks({picks:[[id,before]],pos:0},fresh).picks,[[id,alternateCorrections[id].prompt]]);

const bookBefore=flat(priorBank),bookAfter=flat(applyVerifiedBookletExplanations(priorBank)),fixedBooks=[];
for(const [i,q] of bookAfter.entries()){
 const prior=bookBefore[i];
 assert.equal(prior.id,q.id);assert.equal(prior.answer,q.answer);
 if(prior===q)continue;
 fixedBooks.push(q.id);
 const [book,page,answer,choiceCount,oldSummary,summary]=bookletCorrections[q.id];
 assert.equal(prior.answerNote.summary,oldSummary);assert.equal(q.answerNote.summary,summary);
 assert.deepEqual(q.booklet,{...prior.booklet,id:book,page});assert.equal(q.choices.length,choiceCount);
 assert.deepEqual({...q,choices:prior.choices,answerNote:{...q.answerNote,summary:oldSummary}},prior);
}
assert.deepEqual(fixedBooks.sort(),Object.keys(bookletCorrections).sort());
assert.deepEqual(bookBefore.filter(isVerifiedObsoleteBooklet).map(q=>q.id).sort(),['s-center-seikei-2012-main-q37','s-center-seikei-2020-follow-q15']);
