import {mergeSeikeiCombinations} from './seikei-combinations.mjs?v=1';
function fingerprint(q){let h=2166136261;for(const c of q.prompt+'\n'+(q.choicePractice.context??'')+'\n'+q.answer)h=Math.imul(h^c.codePointAt(0),16777619);return(h>>>0).toString(16).padStart(8,'0');}
export function prepareChoiceSections(sections,pack={},refs={}){return sections.map(s=>({...s,questions:mergeSeikeiCombinations(s.questions.map(q=>{const names=new Set();for(const r of refs.refs?.[q.id]??[]){const t=refs.sections?.[r.section]?.title;if(t)names.add('第'+r.section+'節「'+t+'」'+(r.heading?' › '+r.heading:''));}const v=pack.variants?.[q.id];return {...q,reviewRefs:[...names],...(v?.prompt&&v.explanation&&v.answer===1-q.answer&&v.base===fingerprint(q)?{choiceVariant:v}:{})};}))}));}
export function choosePractice(q,alt){const b=q.originalQuestion??q,v=b.choiceVariant;if(!alt||!v)return b;return {...b,label:v.prompt,prompt:v.prompt,answer:v.answer,explanation:v.explanation,choicePractice:{...b.choicePractice,statement:v.prompt,context:v.context??b.choicePractice.context},originalQuestion:b};}
export function readableSeikeiText(raw=''){const s=String(raw),tag='(?:[A-FＡ-Ｆア-オ①-⑥]|米国|米国政府|英国|フランス|日本|ドイツ|中国|ロシア|スウェーデン|韓国|カナダ|イタリア|アメリカ)',head=new RegExp(tag+'[＝：:]','gu');let t=(s.match(head)??[]).length>1?s.replace(new RegExp('([、。／/]\\s*)(?='+tag+'[＝：:])','gu'),'$1\n'):s;return t.split('\n').map(l=>{if(l.length<95)return l;let out='',line='',d=0;for(const ch of l){line+=ch;if('「『（('.includes(ch))d++;if('」』）)'.includes(ch))d=Math.max(0,d-1);if(ch==='。'&&!d&&line.length>=42){out+=line+'\n';line='';}}return(out+line).trimEnd();}).join('\n');}
export function seikeiFeedback(q,r,correct,el){const wrap=el('div');if(q.matching){const ul=el('ul',null,'matching-feedback');for(const [i,f]of q.answerFields.entries()){const selected=Array.isArray(r)?r[i]:null,ok=selected===f.answer;const li=el('li',f.label+'：'+(ok?'○ ':'× ')+(selected&&!ok?selected+' → ':'')+f.answer+'。'+withSeikeiYear(f.why,q));li.dataset.result=ok?'correct':'wrong';ul.append(li);}wrap.append(ul);}if(q.reviewRefs?.length){const aside=el('aside',null,'choice-review-refs'),ul=el('ul');ul.append(...q.reviewRefs.map(x=>el('li',x)));aside.append(el('strong',correct?'「公共・政経まとめ」の関連箇所':'「公共・政経まとめ」で復習'),ul);wrap.append(aside);}return wrap;}

export function seikeiExamYear(q){return /^s-center-seikei-(19\d{2}|20\d{2})-(?:main|follow)-q\d+/.exec(q?.choicePractice?.id??q?.id??'')?.[1]??null;}
export function withSeikeiYear(raw,q){
 const year=seikeiExamYear(q);
 if(!year||typeof raw!=='string')return raw;
 return raw.replace(/出題時点/g,(match,offset,text)=>{
  if(new RegExp(year+'年(?:度)?(?:の)?\\s*$').test(text.slice(0,offset))||new RegExp('^[（(]\\s*'+year+'年(?:度)?').test(text.slice(offset+match.length)))return match;
  return year+'年度の出題時点';
 });
}
