import {mergeSeikeiCombinations} from './seikei-combinations.mjs?v=1';
function fingerprint(q){let h=2166136261;for(const c of q.prompt+'\n'+(q.choicePractice.context??'')+'\n'+q.answer)h=Math.imul(h^c.codePointAt(0),16777619);return(h>>>0).toString(16).padStart(8,'0');}
export function prepareChoiceSections(sections,pack={},refs={}){return sections.map(s=>({...s,questions:mergeSeikeiCombinations(s.questions.map(q=>{const names=new Set();for(const r of refs.refs?.[q.id]??[]){const t=refs.sections?.[r.section]?.title;if(t)names.add('第'+r.section+'節「'+t+'」'+(r.heading?' › '+r.heading:''));}const v=pack.variants?.[q.id];return {...q,reviewRefs:[...names],...(v?.prompt&&v.explanation&&v.answer===1-q.answer&&v.base===fingerprint(q)?{choiceVariant:v}:{})};}))}));}
export function choosePractice(q,alt){const b=q.originalQuestion??q,v=b.choiceVariant;if(!alt||!v)return b;return {...b,label:v.prompt,prompt:v.prompt,answer:v.answer,explanation:v.explanation,choicePractice:{...b.choicePractice,statement:v.prompt,context:v.context??b.choicePractice.context},originalQuestion:b};}
export function readableSeikeiText(raw=''){const s=String(raw),tag='(?:[A-FＡ-Ｆア-オ①-⑥]|米国|米国政府|英国|フランス|日本|ドイツ|中国|ロシア|スウェーデン|韓国|カナダ|イタリア|アメリカ)',head=new RegExp(tag+'[＝：:]','gu');let t=(s.match(head)??[]).length>1?s.replace(new RegExp('([、。／/]\\s*)(?='+tag+'[＝：:])','gu'),'$1\n'):s;return t.split('\n').map(l=>{if(l.length<95)return l;let out='',line='',d=0;for(const ch of l){line+=ch;if('「『（('.includes(ch))d++;if('」』）)'.includes(ch))d=Math.max(0,d-1);if(ch==='。'&&!d&&line.length>=42){out+=line+'\n';line='';}}return(out+line).trimEnd();}).join('\n');}
export function seikeiFeedback(q,r,correct,el){const wrap=el('div');if(q.matching){const ul=el('ul',null,'matching-feedback');for(const [i,f]of q.answerFields.entries()){const selected=Array.isArray(r)?r[i]:null,ok=selected===f.answer;const li=el('li',f.label+'｜正答：'+f.answer+'。'+(!ok&&selected?'あなたの解答：'+selected+'。':'')+withSeikeiYear(f.why,q));li.dataset.result=ok?'correct':'wrong';ul.append(li);}wrap.append(ul);}if(q.reviewRefs?.length){const aside=el('aside',null,'choice-review-refs'),ul=el('ul');ul.append(...q.reviewRefs.map(x=>el('li',x)));aside.append(el('strong',correct?'「公共・政経まとめ」の関連箇所':'「公共・政経まとめ」で復習'),ul);wrap.append(aside);}return wrap;}

export function seikeiExamYear(q){return /^s-center-seikei-(19\d{2}|20\d{2})-(?:main|follow)-q\d+/.exec(q?.choicePractice?.id??q?.id??'')?.[1]??null;}
export function withSeikeiYear(raw,q){
 const year=seikeiExamYear(q);
 if(!year||typeof raw!=='string')return raw;
 return raw.replace(/出題時点/g,(match,offset,text)=>{
  if(new RegExp(year+'年(?:度)?(?:の)?\\s*$').test(text.slice(0,offset))||new RegExp('^[（(]\\s*'+year+'年(?:度)?').test(text.slice(offset+match.length)))return match;
  return year+'年度の出題時点';
 });
}

// Display only. Never rewrite the stored statement, variant key, or answer.
const judicialReviewFamilies=/^s-center-seikei-(?:2020-main-q28|2014-main-q29)-tf-[1-4]$/;
const tailQuestion=/[か][。？?](?:[（(][^）)]+[）)])?$/;
export function seikeiDisplayedQuestion(q,isAlternate=Boolean(q?.originalQuestion?.choiceVariant)){
 const cp=q?.choicePractice;
 const statement=cp?.statement??q?.prompt;
 const context=cp?.context?.trim()??'';
 if(!cp||q.matching||q.choices?.[0]!=='○ 正しい'||q.choices?.[1]!=='× 誤り'){
  return {statement,context,label:'原題の資料・設問',trueFalse:false};
 }
 if(judicialReviewFamilies.test(q.id)){
  return {statement:isAlternate?statement:'「'+statement.replace(/[。．]$/,'')+'」は、裁判所が違憲審査権を積極的に行使すべきだという立場を支える根拠である。',context:'',trueFalse:true};
 }
 if(!isAlternate||!tailQuestion.test(context)){
  return {statement,context,label:'判定に使う前提・資料',trueFalse:true};
 }
 // Keep a scenario or data, not a trailing instruction about what to select.
 // Only split after a sentence boundary; content in a single mixed sentence
 // remains as scope unless it is a known standalone instruction.
 const parts=context.split(/(?<=。)(?=[^）)])/u).map(p=>p.trim()).filter(Boolean);
 let final=parts.at(-1);
 const standalone=/^(?:この(?:資料|図|とき|ケース)(?:から|の)?|ここから|資料の|上記の|次の(?:記述|文)|各(?:説明|記述|文)|文(?:そのもの)?|判断(?:の組合せ)?|(?:実際の)?(?:取引量|成立数量)|記述|読み取り|説明|輸出量と輸出額|円換算売上の増減|最初の預金を除く、新たな預金の増加額|\d{4}年の実質成長率|.*に当たる行)/u;
 // A number or qualification in the tail may be real data, so only remove
 // recognized instruction clauses that contain no inline data values.
 if(parts.length>1&&tailQuestion.test(final)&&standalone.test(final)&&(!/\d/.test(final)||/^\d{4}年の実質成長率として正しいか。$/.test(final))){
  parts.pop();
 }else if(final){
  const neutral=final.replace(/(?:に照らして[、,]?(?:次の記述は)?正しい|として正しい|として適切|の説明は正しい|に(?:直接)?当たる|の根拠になる|を支える根拠|に該当する|を説明したもの)か[。？?]/u,'について。');
  if(final!==neutral)parts[parts.length-1]=neutral;
 }
 // If a clause still asks the old question, keep access to it without
 // competing with the current statement. Do not silently discard its facts.
 const references=[];
 while(tailQuestion.test(parts.at(-1)??''))references.unshift(parts.pop());
 const reference=references.join('\n')||null;
 return {statement,context:parts.join('\n'),reference,label:'判定に使う前提・資料',trueFalse:true};
}
