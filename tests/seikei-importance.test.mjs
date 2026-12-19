import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {mergePractice,practiceCount} from '../seikei-importance.mjs';
import {importanceGroups,importanceRatings} from '../seikei-importance-data.mjs';
import {prepareChoiceSections,choosePractice} from '../seikei-choice.mjs';
import {applyLawReview} from '../seikei-law-review.mjs';
import {splitIndependentStatements} from '../seikei-independent-statements.mjs';
import {refineSeikeiTopics} from '../seikei-topic-catalog.mjs';
const get=k=>JSON.parse(fs.readFileSync(new URL('../politics-economics-'+k+'.json',import.meta.url)));
const raw=refineSeikeiTopics(splitIndependentStatements(applyLawReview(prepareChoiceSections(get('choice-practice').sections,get('choice-variants'),get('review-refs')))));
const catalog=mergePractice(raw),all=catalog.flatMap(s=>s.questions),rr=raw.flatMap(s=>s.questions),byId=new Map(rr.map(q=>[q.id,q]));
const special=all.find(q=>q.mergedSources?.some(x=>x.id==='s-center-seikei-2018-follow-q3-tf-1'));
test('all 2615 IDs covered exactly once; order stays stable; repeated material has all source labels and correct references',()=>{
 assert.equal(rr.length,2615);assert.equal(Object.values(importanceRatings).flat().length,2615);assert.equal(catalog.length,raw.length);
 assert.equal(new Set(Object.values(importanceRatings).flat()).size,2615);
 const ordered=all.map(q=>q.id);const vote='s-center-seikei-2016-main-q8-tf-4',example='s-center-seikei-2010-main-q10-tf-4';assert.deepEqual(rr.filter(q=>q.id!==vote&&(ordered.includes(q.id)||q.id===example)).map(q=>q.id===example?vote:q.id),ordered);
 const included=all.flatMap(q=>[q.id,...(q.historyAliases??[])]);assert.equal(included.length,rr.length);assert.deepEqual(new Set(included),new Set(byId.keys()));
 for(const q of all){assert.match(q.importance,/^[SABC]$/);assert.equal(q.answer,byId.get(q.id).answer);assert.equal(q.prompt,byId.get(q.id).prompt);assert.ok(q.explanation.startsWith(byId.get(q.id).explanation));if(q.choiceVariant)assert.equal(choosePractice(q,true).importance,q.importance);
 if(q.mergedSources){const member=q.mergedSources.map(s=>s.id);assert.equal(member[0],q.id);for(const source of q.mergedSources){const src=byId.get(source.id).choicePractice;assert.equal(source.label,src.label);assert.equal(source.url,src.url)}if(q.id!==vote)assert.equal(rr.find(x=>member.includes(x.id)).id,q.id)}}
 assert.equal(special.importance,'S');assert.deepEqual(special.mergedSources.map(s=>s.label.match(/\d{4}/)[0]).sort(),['2010','2014','2016','2018']);
 assert.equal(importanceGroups.length,all.filter(q=>q.mergedSources).length); console.log('active/counts',all.length,Object.fromEntries('SABC'.split('').map(k=>[k,all.filter(q=>q.importance===k).length])));
});
test('view-only history aggregates real attempts once, latest flag wins, unresolved ancestors do not destroy attempts; not merged outside this collection',()=>{
 const alias=special.historyAliases[0];const h={[special.id]:{attempts:1,correct:0,lastCorrect:false,lastAt:22,review:{marked:false,at:25}},[alias]:{attempts:2,correct:2,lastCorrect:true,lastAt:15,review:{marked:true,at:17}}};const snapshot=JSON.stringify(h);
 assert.deepEqual(practiceCount(special,h),{attempts:3,correct:2,lastCorrect:false,lastAt:22,review:{marked:false,at:25}});assert.equal(JSON.stringify(h),snapshot);
 assert.equal(practiceCount(special,{[alias]:h[alias]}).correct,2);
 assert.equal(practiceCount(special,{}),undefined);
 const other={id:'outside',prompt:'一つの自治体のみに適用する特別法'};assert.equal(mergePractice([{id:'x',questions:[other]}])[0].questions[0],other);
});

test('broader local allocation tax question retains the narrow variants and historical identifiers',()=>{
 const p='s-center-seikei-',rep=all.find(q=>q.id===p+'2012-main-q9-tf-2');
 assert.equal(rep.importance,'S');
 assert.match(rep.prompt,/国税の一部.*財政力の弱い自治体.*使い道は指定しない/);
 const alt=choosePractice(rep,true);
 assert.match(alt.prompt,/国税の一部.*財政力の弱い自治体.*使い道は個別の補助事業に限定して指定する/);
 assert.equal(alt.prompt,choosePractice(byId.get(rep.id),true).prompt);
 assert.equal(alt.answer,1);
 for(const id of ['2012-main-q9-tf-3','2014-follow-q21-tf-1','2014-main-q13-tf-1']){
  assert.equal(all.find(q=>q.id===p+id),undefined);
  assert.ok(rep.mergedSources.find(s=>s.id===p+id));
  assert.equal(practiceCount(rep,{[p+id]:{attempts:1,correct:1,lastCorrect:true}}).correct,1);
 }
 assert.ok(all.find(q=>q.id===p+'2020-follow-q6-tf-2'));
 assert.match(alt.explanation,/財源を調整.*所得税・法人税/s);
});

test('usual ordinance referendum uses a single true/false card; constitutional referendum stays separate',()=>{
 const p='s-center-seikei-', rep=all.find(q=>q.id===p+'2016-main-q8-tf-4');
 assert.equal(rep.importance,'S');assert.equal(rep.answer,1);assert.equal(choosePractice(rep,true).answer,0);
 assert.match(choosePractice(rep,true).explanation,/吉野川.*憲法95条/);
 assert.deepEqual(new Set(rep.historyAliases),new Set([p+'2010-main-q10-tf-4',p+'2020-main-q18-matching-field-2']));
 assert.notEqual(rep.id,special.id);assert.equal(special.importance,'S');
});

test('material questions show option descriptions and preserve source markers and answer indexes',async()=>{
 const {seikeiChoiceLabel}=await import('../seikei-material-tables.mjs');
 const fiscal=all.filter(q=>q.choicePractice?.id==='s-center-seikei-2019-follow-q25');
 assert.deepEqual(fiscal.map(q=>q.choices[q.answer]),['イ','ア','エ','ウ']);
 for(const [id,n] of [['2019-follow-q25',4],['2014-follow-q5',3],['2014-follow-q10',3]]){
  const cards=all.filter(q=>q.choicePractice?.id==='s-center-seikei-'+id);assert.equal(cards.length,n);
  for(const q of cards)for(const marker of q.choices){
   assert.match(marker,/^[ア-エ]$/);
   assert.ok(seikeiChoiceLabel(q,marker).startsWith(marker+'：'));
  }
 }
 for(const q of fiscal)assert.equal(seikeiChoiceLabel(q,'?'),'?');
});

test('yen/dollar directions test the same conclusion but the exchange-rate arithmetic stays separate',()=>{
 const prefix='s-center-seikei-2019-main-q15-matching-part-';
 const arithmetic=all.find(q=>q.id===prefix+'1'), yen=all.find(q=>q.id===prefix+'2'), dollar=byId.get(prefix+'3');
 assert.ok(arithmetic);assert.equal(arithmetic.choices[arithmetic.answer],'1ドル＝80円');
 assert.equal(yen.choices[yen.answer],'円高');assert.equal(dollar.choices[dollar.answer],'ドル安');
 assert.deepEqual(yen.historyAliases,[prefix+'3']);
 assert.equal(all.find(q=>q.id===prefix+'3'),undefined);
 assert.match(yen.explanation,/円高・ドル安/);
 assert.equal(practiceCount(yen,{[prefix+'3']:{attempts:1,correct:1,lastCorrect:true}}).correct,1);
});

test('textbook page links distinguish provenance, topics, and unknown pages',async()=>{
 const {seikeiTextbookPages:pages}=await import('../seikei-textbook-pages.mjs');
 const fromBook=JSON.parse(fs.readFileSync(new URL('../politics-economics.json',import.meta.url))).sections.filter(s=>s.collection==='教科書').flatMap(s=>s.questions);
 assert.equal(fromBook.length,345);
 assert.equal(fromBook.filter(q=>pages(q).length===1).length,345);
 assert.deepEqual(pages(fromBook.find(q=>q.id.includes('-8254-'))),['16–17']);
 const pide=id=>'s-center-seikei-'+id;
 const ck=id=>all.find(q=>q.id===pide(id));
 assert.deepEqual(pages(ck('2019-follow-q25-matching-part-1')),['18']);
 assert.deepEqual(pages(ck('2012-main-q9-tf-2')),['18']);
 assert.deepEqual(pages(ck('2020-follow-q6-tf-2')),[]);
 assert.deepEqual(pages(ck('2020-main-q5-tf-4')),[]);
 assert.deepEqual(pages(ck('2016-main-q8-tf-4')),['18']);
 assert.deepEqual(pages(special),['49']);
 assert.deepEqual(pages(ck('2019-main-q15-matching-part-1')),[]);
 assert.deepEqual(pages(ck('2019-main-q15-matching-part-2')),['165']);
 assert.deepEqual(pages({id:'other',prompt:'地方交付税',explanation:'地方交付税'}),[]);
 assert.deepEqual(pages({choicePractice:{reviewRefs:[{section:18}]},prompt:'地方税',explanation:'地方税'}),[]);
});

test('true/false prompts and reference material make only the graded proposition the target',async()=>{
 const {seikeiDisplayedQuestion:disp}=await import('../seikei-choice.mjs');
 const raw=prepareChoiceSections(get('choice-practice').sections,get('choice-variants'),get('review-refs')).flatMap(x=>x.questions);
 const id='s-center-seikei-2020-main-q28-tf-1',q=raw.find(q=>q.id===id),a=choosePractice(q,true);
 assert.equal(q.answer,1);assert.equal(a.answer,0);
 assert.equal(disp(q).context,'');
 assert.match(disp(q).statement,/違憲審査権を積極的に行使すべき/);
 assert.equal(disp(a).context,'');
 assert.equal(disp(a).statement,a.prompt);
 let {originalQuestion,choiceVariant,...saved}=a;
 assert.deepEqual(disp(saved,true),disp(a));
 for (const prefix of ['2020-main-q28','2014-main-q29']) {
   for(const q of raw.filter(x=>x.id.startsWith('s-center-seikei-'+prefix+'-tf-'))){
    assert.equal(disp(q).context,'');
    assert.equal(disp(choosePractice(q,true)).context,'');
   }
 }
 const econ=raw.find(q=>q.id==='s-center-seikei-2020-follow-q32-tf-1'), currency=disp(choosePractice(econ,true));
 assert.match(currency.context,/4億ドル.*105円.*115円/);
 assert.doesNotMatch(currency.context,/増減として正しいか/);
 const variants=raw.filter(q=>q.choiceVariant).map(q=>choosePractice(q,true));
 assert.ok(variants.some(q=>disp(q).reference?.includes('どの')));
 for(const q of variants.filter(q=>disp(q).reference)){
   assert.ok(disp(q).reference.split('\n').every(line=>q.choicePractice.context.includes(line)));
   assert.doesNotMatch(disp(q).context,/[か][。？?]$/);
 }
 const table=all.find(q=>q.id==='s-center-seikei-2019-follow-q25-matching-part-1');
 assert.equal(disp(table).context,table.choicePractice.context);
 assert.equal(disp(table).statement,table.prompt);
});

test('public principles moves exactly the chapter, preserving IDs and card identity',async()=>{
 const {rehomePublicPrinciples,publicPrinciplesCollection,publicPrinciplesChapter}=await import('../seikei-topic-catalog.mjs');
 const other=[{id:'public-original',questions:[{id:'pub-1'}]}];
 const p=rehomePublicPrinciples(catalog,other);
 const added=p.publicStudies.slice(1), count=ss=>ss.flatMap(s=>s.questions);
 assert.equal(added.length,11);assert.equal(count(added).length,377);
 assert.equal(p.publicStudies[0],other[0]);
 assert.ok(added.every(s=>s.chapter===publicPrinciplesChapter&&s.collection===publicPrinciplesCollection));
 assert.ok(p.politics.every(s=>s.chapter!=='公共空間の基本原理'));
 assert.deepEqual(new Set(count([...p.politics,...added])),new Set(all));
 assert.equal(count(p.politics).length+count(added).length,all.length);
 assert.equal(added[0].questions[0],catalog.find(s=>s.id===added[0].id).questions[0]);
 assert.ok(p.politics.some(s=>s.title.includes('地方自治制度')));
});

test('public workbook pages show exact main-book start, with a view instead of duplicate cards',async()=>{
 const {rehomePublicPrinciples}=await import('../seikei-topic-catalog.mjs');
 const {publicReferenceNavigation,publicWorkbookReview}=await import('../public-reference-book.mjs');
 const source=JSON.parse(fs.readFileSync(new URL('../public-studies.json',import.meta.url))).sections.filter(s=>s.collection!=='12月4日 写真教材');
 const p=rehomePublicPrinciples(catalog,source);
 const ref=publicReferenceNavigation(p.publicStudies);
 assert.equal(ref.originals.length,p.publicStudies.length);
 const target=source.filter(s=>/現代社会から選定|共通テスト対策.*自作/.test(s.collection)).flatMap(s=>s.questions);
 assert.deepEqual(new Set(ref.themes.flatMap(s=>s.questions)),new Set(target));
 assert.equal(ref.themes.flatMap(s=>s.questions).length,382);
 assert.equal(ref.themes.at(-1).questions.length,8);
 assert.equal(ref.referenceById.has(source.find(s=>s.collection==='教科書').questions[0].id),false);
 const wb=ref.originals.find(s=>s.id.endsWith('theme-08'));
 assert.match(wb.title,/本冊 p\.46/);
 assert.equal(wb.questions[0].workbook.page,11);
 const fakeEl=(name,value)=>({value,children:[],append(...c){this.children.push(...c);}});
 const refs=publicWorkbookReview(wb.questions[0],ref.referenceById,fakeEl);
 assert.match(refs.children[0].value,/本冊 p\.46/);
 assert.match(refs.children[2].value,/旺文社.*五訂版/);
});
