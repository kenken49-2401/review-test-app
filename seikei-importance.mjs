import {importanceGroups,importanceRatings} from './seikei-importance-data.mjs?v=4';
import {combinationStats} from './seikei-combinations.mjs?v=2';
const prefix='s-center-seikei-';
const ranks=new Map(Object.entries(importanceRatings).flatMap(([rank,ids])=>ids.map(id=>[prefix+id,rank])));
const groups=new Map();
for(const g of importanceGroups){const ids=g.map(id=>prefix+id);for(const id of ids){if(groups.has(id))throw Error('Duplicate importance group membership: '+id);groups.set(id,ids)}}
const localTaxId=prefix+'2012-main-q9-tf-2';
const localTaxNote=' 原資には所得税・法人税などの国税の一部が使われ、財政力の強い自治体が弱い自治体へ直接渡す制度ではない。';
export function mergePractice(sections) {
 const qs=new Map(sections.flatMap(s=>s.questions.map(q=>[q.id,q]))),seen=new Set();
 return sections.map(s=>({...s,questions:s.questions.flatMap(q=>{
  if(!ranks.has(q.id))return [q];
  const group=groups.get(q.id);if(group&&seen.has(group))return [];
  if(group)seen.add(group);
  const members=group?[q,...group.filter(id=>id!==q.id&&qs.has(id)).map(id=>qs.get(id))]:[q];
  const importance=ranks.get(q.id);
  if(members.length===1)return [{...q,importance}];
  const study=q.id===localTaxId?{...q,explanation:q.explanation+localTaxNote,choiceVariant:q.choiceVariant&&{...q.choiceVariant,explanation:q.choiceVariant.explanation+localTaxNote}}:q;
  return [{...study,importance,mergedSources:members.map(m=>({id:m.id,label:m.choicePractice.label,url:m.choicePractice.url,context:m.choicePractice.context,prompt:m.prompt,answerText:m.choices?.[m.answer],explanation:m.explanation})),historyAliases:members.slice(1).map(m=>m.id),
   inheritedQuestions:members.map(m=>({id:m.id,splitParentId:m.splitParentId,comboSourceIds:m.comboSourceIds})),
   reviewRefs:[...new Set(members.flatMap(m=>m.reviewRefs??[]))]}];
 })})).filter(s=>s.questions.length);
}
export function practiceCount(q,h){
 if(!q.historyAliases)return combinationStats(q,h);
 const entries=[q.id,...q.historyAliases].map(id=>h[id]).filter(Boolean);
 const actual=entries.filter(e=>e.attempts>0),review=entries.filter(e=>e.review).sort((a,b)=>(b.review.at??0)-(a.review.at??0))[0]?.review;
 if(!actual.length){
  const inherited=q.inheritedQuestions.map(x=>combinationStats(x,h)).filter(Boolean);
  const best=inherited.find(x=>x.correct>0)??inherited.find(x=>x.review?.marked);
  return best||review?{...{attempts:0,correct:0,lastCorrect:null},...best,...(review&&{review})}:undefined;
 }
 const latest=actual.reduce((a,b)=>(a.lastAt??0)>=(b.lastAt??0)?a:b);
 return {attempts:actual.reduce((s,e)=>s+e.attempts,0),correct:actual.reduce((s,e)=>s+(e.correct??0),0),lastCorrect:latest.lastCorrect,lastAt:latest.lastAt,...(review&&{review})};
}
export function importanceSources(q,el){
 if(!q.mergedSources)return null;
 const d=el('details'),ul=el('ul');
 for(const x of q.mergedSources){const li=el('li'),label=el(x.url?'a':'span',x.label);
 if(x.url){label.href=x.url;label.target='_blank';label.rel='noopener noreferrer'}li.append(label);const original=el('details');original.append(el('summary','この出典の設問・解説'));if(x.context)original.append(el('p',x.context));original.append(el('p',x.prompt),el('strong',x.answerText??''),el('p',x.explanation));li.append(original);ul.append(li)}
 d.append(el('summary','同じ論点で出題された原題・記述（'+q.mergedSources.length+'件）'),ul);return d;
}
export const importanceLabel={S:'最重要',A:'重要',B:'標準',C:'補足'};
