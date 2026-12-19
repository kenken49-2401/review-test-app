import {referenceSections,publicPrinciplesCollection} from './seikei-topic-catalog.mjs?v=6';
import {publicReferenceById,mainBookPages} from './public-reference-data.mjs?v=1';

export const publicReferenceCollection='集中講義 本冊ページ別';
export const publicReferenceEdition='旺文社『共通テスト 公共、政治・経済 集中講義』五訂版';
const movedNumber=s=>s.collection===publicPrinciplesCollection?Number(/^s-center-reference-(\d+)-choice-practice$/.exec(s.id)?.[1]):0;
function workbookNumber(s){
 return Number(/^s-workbook-261204-theme-(\d+)$/.exec(s.id)?.[1]);
}
function pageSuffix(n){return mainBookPages[n]?' · 本冊 p.'+mainBookPages[n]+'〜':'';}
function studyChapter(n){
 return n<=2?'公共の扉｜私たちと公共的な空間'
  :n<=7?'公共の扉｜人間のあり方・生き方と倫理'
  :n<=18?'公共の扉｜公共的な空間における基本的原理'
  :referenceSections[n].chapter;
}
// Extra navigation references the same questions, never a copy of the bank.
export function publicReferenceNavigation(sections){
 const referenceById=new Map();
 const buckets=new Map();
 const unmatched=[];
 const originals=sections.map(section=>{
  const number=movedNumber(section)||workbookNumber(section);
  if(number){
   for(const q of section.questions){
    referenceById.set(q.id,number);
    for(const alias of q.historyAliases??[])referenceById.set(alias,number);
   }
   return {...section,title:section.title+pageSuffix(number)};
  }
  if(section.collection!=='センター試験 現代社会から選定'&&section.collection!=='共通テスト対策・一問一答（自作）')return section;
  for(const q of section.questions){
   const n=publicReferenceById[q.id];
   if(!referenceSections[n]){unmatched.push(q);continue;}
   if(!buckets.has(n))buckets.set(n,[]);
   buckets.get(n).push(q);
   referenceById.set(q.id,n);
  }
  return section;
 });
 const themes=[...buckets].sort(([a],[b])=>a-b).map(([n,questions])=>({
  id:'s-public-obunsha-ref-'+n,collection:publicReferenceCollection,chapter:studyChapter(n),
  title:'第'+n+'節 '+referenceSections[n].title+pageSuffix(n),questions
 }));
 if(unmatched.length)themes.push({id:'s-public-obunsha-ref-unmatched',collection:publicReferenceCollection,chapter:'参考書の該当箇所を確認できなかった問題',title:'掲載箇所未確認',questions:unmatched});
 return {originals,themes,referenceById};
}
export function publicWorkbookReview(q,referenceById,el){
 const n=referenceById.get(q?.id);
 if(!n)return null;
 const aside=el('aside',null,'choice-review-refs');
 aside.append(el('strong',mainBookPages[n]?'参考書の復習先：本冊 p.'+mainBookPages[n]+'〜':'参考書の関連箇所'));
 aside.append(el('p','第'+n+'節「'+referenceSections[n].title+'」','muted'));
 aside.append(el('p',publicReferenceEdition,'muted'));
 return aside;
}
