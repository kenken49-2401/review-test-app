// node tools/build-seikei-principles.mjs [--inventory=PATH] [--report=PATH] [--out=PATH] review*.jsonl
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
  const choice=mergePractice(refineSeikeiTopics(splitIndependentStatements(applyLawReview(prepared))));
  const sections=[...source.sections.filter(s=>s.collection!=='12月4日 写真教材'),...extra.sections,...check.sections,...choice];
  return new Map(rehomePublicPrinciples(sections,[]).politics.flatMap(s=>s.questions.map(q=>{
    const raw=rawById.get(q.id),rawAlt=variants.variants[q.id],alt=q.choiceVariant?choosePractice(q,true):null;
    const changedBase=raw&&statementKey(q)!==statementKey(raw);
    const changedAlt=raw&&alt&&(!rawAlt||statementKey(alt)!==statementKey(choosePractice({...raw,choiceVariant:rawAlt},true)));
    return [q.id,{q,alt,section:s.title,collection:s.collection,changedBase,changedAlt,derived:!raw&&!!q.choicePractice}];
  })));
}
export function compile(rows,catalog=activeCatalog()){
  const items={},seen=new Map(),conflicts=new Set(),inactive=new Set(),ignored=[],missingAlt=[],counts={add:0,keep:0,verify:0};
  for(const row of rows){
    if(!row||typeof row.id!=='string'||!Object.hasOwn(counts,row.status)||!['base','alt'].every(k=>row[k]===null||(typeof row[k]==='string'&&row[k].trim()))) throw Error('Invalid review row: '+row?.id);
    if(!catalog.has(row.id)){inactive.add(row.id);continue;}
    const prior=seen.get(row.id);
    if(prior && ['base','alt','status'].some(k=>prior[k]!==row[k]))conflicts.add(row.id);
    seen.set(row.id,row);
  }
  for(const [id,row] of [...seen].sort(([a],[b])=>a.localeCompare(b))){
    if(conflicts.has(id))continue;
    counts[row.status]++;
    if(row.status!=='add')continue;
    const {q,alt,changedBase,changedAlt,derived}=catalog.get(id);
    if(!row.base&&!row.alt)throw Error('Empty add '+id);
    if(alt&&!row.alt){missingAlt.push(id);continue;}
    // Early reviewers saw the raw bank, not every downstream correction. Never
    // attach a possibly stale rationale to a revised or independently split item.
    if(((changedBase||derived)&&row.base&&row.baseKey!==statementKey(q)) ||
       ((changedAlt||derived)&&row.alt&&alt&&row.altKey!==statementKey(alt))){
      ignored.push([id,'both','effective question needs review']);continue;
    }
    for(const [name,form] of [['base',q],['alt',alt]]){
      const note=row[name]?.trim();if(!note)continue;
      if(!form){ignored.push([id,name,'unavailable']);continue;}
      if(form.explanation?.includes(note)){ignored.push([id,name,'already present']);continue;}
      const key=statementKey(form);(items[id]??={})[key]=note;
    }
  }
  return {pack:{version:1,items},report:{active:catalog.size,reviewed:seen.size-conflicts.size,counts,unreviewed:catalog.size-seen.size,conflicts:[...conflicts],inactive:[...inactive],ignored,missingAlt,publishedIds:Object.keys(items).length,publishedForms:Object.values(items).reduce((n,v)=>n+Object.keys(v).length,0)}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),option=k=>args.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3),catalog=activeCatalog();
  if(option('inventory'))fs.writeFileSync(option('inventory'),[...catalog].map(([id,{section,collection,q,alt}])=>JSON.stringify({id,section,collection,prompt:q.prompt,baseKey:statementKey(q),altKey:alt?statementKey(alt):null})).join('\n')+'\n');
  const paths=args.filter(a=>!a.startsWith('--')),rows=paths.flatMap(p=>fs.readFileSync(p,'utf8').split('\n').filter(s=>s.trim()).map(s=>JSON.parse(s)));
  const {pack,report}=compile(rows,catalog);
  if(option('out'))fs.writeFileSync(option('out'),JSON.stringify(pack)+'\n');
  if(option('report'))fs.writeFileSync(option('report'),JSON.stringify(report,null,2)+'\n');
  for(const k of ['active','reviewed','unreviewed','counts','conflicts','inactive','ignored','missingAlt','publishedIds','publishedForms'])console.log(k,Array.isArray(report[k])?report[k].length:report[k]);
}
