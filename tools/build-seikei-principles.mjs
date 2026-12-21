import {applyVerifiedEditorialAlternates,applyVerifiedWorkbookTranscription,applyVerifiedBookletExplanations,isVerifiedObsoleteBooklet} from '../seikei-verified-editorial.mjs';
// node tools/build-seikei-principles.mjs [--inventory=PATH] [--report=PATH] [--out=PATH] [--previous=PATH] [--allow-certified-alternate-only] review*.jsonl
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {prepareChoiceSections,choosePractice} from '../seikei-choice.mjs';
import {applyLawReview} from '../seikei-law-review.mjs';
import {splitIndependentStatements} from '../seikei-independent-statements.mjs';
import {refineSeikeiTopics,rehomePublicPrinciples} from '../seikei-topic-catalog.mjs';
import {mergePractice} from '../seikei-importance.mjs';
import {statementKey} from '../seikei-principles.mjs';

const bank=name=>JSON.parse(fs.readFileSync(new URL('../'+name+'.json',import.meta.url)));
export function activeCatalog(){
  const source=bank('politics-economics'),extra=bank('politics-economics-applied'),check=bank('politics-economics-dec18-check');
  const raw=bank('politics-economics-choice-practice').sections,variants=bank('politics-economics-choice-variants');
  const rawById=new Map(raw.flatMap(s=>s.questions.map(q=>[q.id,q])));
  const prepared=prepareChoiceSections(raw,variants,bank('politics-economics-review-refs'));
  const choice=mergePractice(refineSeikeiTopics(splitIndependentStatements(applyVerifiedEditorialAlternates(applyLawReview(prepared)))));
  const sections=[...applyVerifiedBookletExplanations(applyVerifiedWorkbookTranscription(source.sections)).filter(s=>s.collection!=='12月4日 写真教材'),...extra.sections,...check.sections,...choice];
  return new Map(rehomePublicPrinciples(sections,[]).politics.flatMap(s=>s.questions.filter(q=>!isVerifiedObsoleteBooklet(q)).map(q=>{
    const raw=rawById.get(q.id),rawAlt=variants.variants[q.id],alt=q.choiceVariant?choosePractice(q,true):null;
    const changedBase=raw&&statementKey(q)!==statementKey(raw);
    const changedAlt=raw&&alt&&(!rawAlt||statementKey(alt)!==statementKey(choosePractice({...raw,choiceVariant:rawAlt},true)));
    return [q.id,{q,alt,section:s.title,collection:s.collection,changedBase,changedAlt,derived:!raw&&!!q.choicePractice}];
  })));
}
const editorialArtifact=/(?:https?:\/\/|<Cite\b|turn\d+(?:search|view|fetch)\d+|【根拠】|［出典[：:])/iu;
function usableReason(text){
  const cleaned=text?.replace(/\u200b/gu,'').trim();
  return cleaned&&!editorialArtifact.test(cleaned)?cleaned:null;
}
export function compile(rows,catalog=activeCatalog(),{allowCertifiedAlternateOnly=false}={}){
  const items={},seen=new Map(),conflicts=new Set(),inactive=new Set(),ignored=[],missingAlt=[],counts={add:0,keep:0,verify:0};
  for(const row of rows){
    if(!row||typeof row.id!=='string'||!Object.hasOwn(counts,row.status)||!['base','alt'].every(k=>row[k]===null||(typeof row[k]==='string'&&row[k].trim()))) throw Error('Invalid review row: '+row?.id);
    if(!catalog.has(row.id)){inactive.add(row.id);continue;}
    const prior=seen.get(row.id);
    if(prior && ['base','alt','status','baseKey','altKey','baseIndependentlyCertified','baseCertificationText'].some(k=>prior[k]!==row[k]))conflicts.add(row.id);
    seen.set(row.id,row);
  }
  for(const [id,row] of [...seen].sort(([a],[b])=>a.localeCompare(b))){
    if(conflicts.has(id))continue;
    counts[row.status]++;
    if(row.status!=='add')continue;
    const {q,alt,changedBase,changedAlt,derived}=catalog.get(id);
    if(!row.base&&!row.alt)throw Error('Empty add '+id);
    const certifiedAlternateOnly=allowCertifiedAlternateOnly&&alt&&!row.base&&row.alt&&
      row.baseIndependentlyCertified===true&&typeof row.note==='string'&&row.note.trim()&&
      typeof q.explanation==='string'&&q.explanation.trim()&&q.explanation===row.baseCertificationText&&
      row.baseKey===statementKey(q)&&row.altKey===statementKey(alt);
    if(alt&&(!row.base||!row.alt)&&!certifiedAlternateOnly){missingAlt.push(id);continue;}
    if(['base','alt'].some(k=>row[k]&&!usableReason(row[k]))){ignored.push([id,'both','editorial artifact']);continue;}
    // Early reviewers saw the raw bank, not every downstream correction. Never
    // attach a possibly stale rationale to a revised or independently split item.
    if(((changedBase||derived)&&row.base&&row.baseKey!==statementKey(q)) ||
       ((changedAlt||derived)&&row.alt&&alt&&row.altKey!==statementKey(alt))){
      ignored.push([id,'both','effective question needs review']);continue;
    }
    for(const [name,form] of [['base',q],['alt',alt]]){
      const note=usableReason(row[name]);if(!note)continue;
      if(!form){ignored.push([id,name,'unavailable']);continue;}
      if(form.explanation?.includes(note)){ignored.push([id,name,'already present']);continue;}
      const key=statementKey(form);(items[id]??={})[key]=note;
    }
  }
  return {pack:{version:1,items},report:{active:catalog.size,reviewed:seen.size-conflicts.size,counts,unreviewed:catalog.size-seen.size,conflicts:[...conflicts],inactive:[...inactive],ignored,missingAlt,publishedIds:Object.keys(items).length,publishedForms:Object.values(items).reduce((n,v)=>n+Object.keys(v).length,0)}};
}
// A later review may flag an already released row. Report it, but do not
// silently overwrite or remove any previously published form.
export function preservePublished(previous,candidate,rows=[]){
  if(previous?.version!==1||!previous.items||candidate.version!==1) throw Error('Unsupported principles pack');
  const items=structuredClone(previous.items),conflicts=[],newIds=[],flaggedExisting=new Set(),existingIds=Object.keys(items).length;
  let newForms=0,existingForms=0;
  for(const notes of Object.values(items))existingForms+=Object.keys(notes).length;
  for(const row of rows)if(row.status==='verify'&&Object.hasOwn(previous.items,row.id))flaggedExisting.add(row.id);
  for(const [id,forms] of Object.entries(candidate.items)){
    if(!Object.hasOwn(items,id)){items[id]={};newIds.push(id);}
    for(const [key,note] of Object.entries(forms)){
      if(Object.hasOwn(items[id],key)){if(items[id][key]!==note)conflicts.push({id,key});continue;}
      items[id][key]=note;newForms++;
    }
  }
  return {pack:{...previous,items},preservation:{existingIds,existingForms,newIds:newIds.length,newForms,flaggedExisting:[...flaggedExisting],preservedTextConflicts:conflicts}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),option=k=>args.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3),catalog=activeCatalog();
  if(option('inventory'))fs.writeFileSync(option('inventory'),[...catalog].map(([id,{section,collection,q,alt}])=>JSON.stringify({id,section,collection,prompt:q.prompt,baseKey:statementKey(q),altKey:alt?statementKey(alt):null})).join('\n')+'\n');
  const paths=args.filter(a=>!a.startsWith('--')),rows=paths.flatMap(p=>fs.readFileSync(p,'utf8').split('\n').filter(s=>s.trim()).map(s=>JSON.parse(s)));
  const built=compile(rows,catalog,{allowCertifiedAlternateOnly:args.includes('--allow-certified-alternate-only')}),previous=option('previous'),report=built.report;
  const result=previous?preservePublished(JSON.parse(fs.readFileSync(previous,'utf8')),built.pack,rows):built;
  const {pack}=result;
  if(previous){report.preservation=result.preservation;report.publishedIds=result.preservation.existingIds+result.preservation.newIds;report.publishedForms=result.preservation.existingForms+result.preservation.newForms;}
  if(option('out'))fs.writeFileSync(option('out'),JSON.stringify(pack)+'\n');
  if(option('report'))fs.writeFileSync(option('report'),JSON.stringify(report,null,2)+'\n');
  for(const k of ['active','reviewed','unreviewed','counts','conflicts','inactive','ignored','missingAlt','publishedIds','publishedForms'])console.log(k,Array.isArray(report[k])?report[k].length:report[k]);
}
