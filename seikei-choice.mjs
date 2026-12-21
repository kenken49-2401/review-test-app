import {mergeSeikeiCombinations} from './seikei-combinations.mjs?v=1';
import {withGraphGuide} from './seikei-graph-guides.mjs?v=1';
function fingerprint(q){let h=2166136261;for(const c of q.prompt+'\n'+(q.choicePractice.context??'')+'\n'+q.answer)h=Math.imul(h^c.codePointAt(0),16777619);return(h>>>0).toString(16).padStart(8,'0');}
// Sources: https://www.fsa.go.jp/access/15/200303c.html and https://www.bis.org/committees/bcbs/history
const bankRationales = {
  "s-center-seikei-2013-main-q6-tf-1": "たとえば貸出先が倒産しても、自己資本が厚ければ、銀行はその損失に耐えやすい。海外に拠点を持つ銀行が支払いに行き詰まると、資金を貸している外国の銀行にも損失が及びうる。そこで各国は、国際金融を安定させ、規制の緩い国の銀行だけが競争で有利にならないよう、国際的に活動する銀行に共通の最低基準を設けた。日本では、海外拠点を持たない銀行には別の国内基準が適用される。",
  "s-center-seikei-2011-main-q34-tf-2": "ある国の銀行が返済できなくなると、その銀行に資金を貸した外国の銀行にも損失が及びうる。だから国際的に活動する銀行には、損失を吸収できるだけの自己資本を持つよう、国をまたぐ共通の最低基準がある。"
};
function withRationale(q,id){const note=bankRationales[id];return note ? {...q,explanation:q.explanation+"\n\n"+note} : q;}
export function prepareChoiceSections(sections,pack={},refs={}){return sections.map(s=>({...s,questions:mergeSeikeiCombinations(s.questions.map(q=>{const names=new Set();for(const r of refs.refs?.[q.id]??[]){const t=refs.sections?.[r.section]?.title;if(t)names.add('第'+r.section+'節「'+t+'」'+(r.heading?' › '+r.heading:''));}const v=pack.variants?.[q.id];return {...withRationale(q,q.id),reviewRefs:[...names],...(v?.prompt&&v.explanation&&v.answer===1-q.answer&&v.base===fingerprint(q)?{choiceVariant:withRationale(v,q.id)}:{})};})).map(withGraphGuide)}));}
export function choosePractice(q,alt){const b=q.originalQuestion??q,v=b.choiceVariant;if(!alt||!v)return b;return {...b,label:v.prompt,prompt:v.prompt,answer:v.answer,explanation:v.explanation,choicePractice:{...b.choicePractice,statement:v.prompt,context:v.context??b.choicePractice.context},originalQuestion:b};}
export function readableSeikeiText(raw=''){const s=String(raw),tag='(?:[A-FＡ-Ｆア-オ①-⑥]|米国|米国政府|英国|フランス|日本|ドイツ|中国|ロシア|スウェーデン|韓国|カナダ|イタリア|アメリカ)',head=new RegExp(tag+'[＝：:]','gu');let t=(s.match(head)??[]).length>1?s.replace(new RegExp('([、。／/]\\s*)(?='+tag+'[＝：:])','gu'),'$1\n'):s;return t.split('\n').map(l=>{if(l.length<95)return l;let out='',line='',d=0;for(const ch of l){line+=ch;if('「『（('.includes(ch))d++;if('」』）)'.includes(ch))d=Math.max(0,d-1);if(ch==='。'&&!d&&line.length>=42){out+=line+'\n';line='';}}return(out+line).trimEnd();}).join('\n');}
export function seikeiFeedback(q,r,correct,el){const wrap=el('div');if(q.matching){const ul=el('ul',null,'matching-feedback');for(const [i,f]of q.answerFields.entries()){const selected=Array.isArray(r)?r[i]:null,ok=selected===f.answer;const li=el('li',f.label+'｜正答：'+f.answer+'。'+(!ok&&selected?'あなたの解答：'+selected+'。':'')+withSeikeiYear(f.why,q));li.dataset.result=ok?'correct':'wrong';ul.append(li);}wrap.append(ul);}if(q.graphGuide?.solution?.length && (!q.matching || q.answerFields?.length!==q.graphGuide.solution.length || !q.answerFields?.every(f=>q.graphGuide.solution.includes(f.label+'：'+f.answer)))) {
const aside=el('aside',null,'seikei-graph-solution'),list=el('ul');
for(const row of q.graphGuide.solution)list.append(el('li',row));
aside.append(el('strong','図の記号と項目の対応'),list);wrap.append(aside);
}if(q.choicePractice?.id===diversificationId)wrap.append(diversificationContrast(el));if(q.reviewRefs?.length){const aside=el('aside',null,'choice-review-refs'),ul=el('ul');ul.append(...q.reviewRefs.map(x=>el('li',x)));aside.append(el('strong',correct?'「公共・政経まとめ」の関連箇所':'「公共・政経まとめ」で復習'),ul);wrap.append(aside);}return wrap;}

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
const diversificationId='s-center-seikei-2019-follow-q14';
const coveredAlternate=/^s-center-seikei-(?:2019-(?:follow-q(?:14|18)|main-q29)|2018-main-q31|2012-follow-q13|2010-main-q32|2017-follow-q31)(?:-tf-[1-4])$/;
const diversificationCases=[
 '不振事業をB社に分け、A社から完全に切り離す',
 '増えた資産の管理と運用だけをC社に委託する',
 'D社を買収し、その技術を既存製品の品質向上だけに使う',
 'E社を吸収合併し、基幹事業を続けながらその技術で別の成長事業を立ち上げる',
];

function diversificationContrast(el){
 const box=el('aside',null,'seikei-diversification-contrast');
 box.style.cssText='border:1px solid var(--line);border-radius:8px;padding:.65rem .8rem;margin:.7rem 0';
 const list=el('dl');list.style.cssText='display:grid;gap:.4rem;margin:.45rem 0 0';
 for(const [name,reason] of [
  ['既存の製品を改良','同じ事業分野を強化する。事業分野は増えない。'],
  ['別の事業を新設','従来の事業を続けながら新分野に進出する。事業分野が増える。']
 ]){
  const row=el('div');row.style.cssText='padding:.35rem .55rem;background:var(--paper);border-radius:6px';
  const title=el('dt',name),detail=el('dd',reason);title.style.fontWeight='700';detail.style.margin='0';
  row.append(title,detail);list.append(row);
 }
 box.append(el('strong','買収・合併そのものではなく、その後の事業を見る'),list);
 return box;
}

const emptyCheck=/^(?:(?:この|次の|以下の|各|上記の|いずれの)?(?:記述|文|説明|判断|読み取り|候補|選択肢)(?:そのもの)?(?:は|が|を)?[、, ]*)?(?:(?:このとき|この場面で)[、, ]*)?(?:正しい(?:記述|文|説明)?|適切(?:な(?:記述|文|説明))?|妥当(?:な(?:記述|文|説明))?)$/u;
function neutralSeikeiContext(context,statement,isAlternate){
 const pieces=context.split(/(?<=。)(?=[^）)」』])/u).map(s=>s.trim()).filter(Boolean);
 const topics=[],info=[];
 for(const part of pieces){
  if(!tailQuestion.test(part)){info.push(part);continue;}
  // 「X・YはAとBのいずれか」は範囲を指定する文。設問ではない。
  if(/いずれか[。？?]$/u.test(part)){info.push(part.replace(/いずれか[。？?]$/u,'いずれかとする。'));continue;}
  let base=part.replace(/か[。？?](?:[（(][^）)]+[）)])?$/u,'').trim();
  if(!base||emptyCheck.test(base))continue;
  // Keep numeric or conditional inputs separately from the old instruction.
  base=base.replace(/^(GDPが[\d,]+)なら[、,](.*)$/u,(_,value,rest)=>{
   info.push(value.replace('が','は')+'とする。');
   return rest;
  });
  if(/^(?:示された|次の|この)(?:記述|説明|数値|額).*は正しい$/u.test(base))continue;
  const generic=/^(.*?)(?:について|に関して)[、, ]*(?:(?:この|次の|各)?(?:記述|文|説明)(?:そのもの)?[はが])?(?:(?:正しい|適切)(?:な(?:記述|説明))?)$/u.exec(base);
  let topic=(generic?.[1]??base)
   .replace(/^(民法)は何法に属する$/u,'$1の法分野')
   .replace(/^また、(.*)は、民法を理解するどんな手掛かりになる$/u,'民法を理解する背景：$1')
   .replace(/(?:の説明として|について|に関する説明は)[、, ]*([^。]*?出題(?:の)?(?:時点|当時|時)|\d{4}年(?:の)?時点)(?:の制度)?(?:で|に|の日本を踏まえて|に照らして)?正しい$/u,'（$1）')
   .replace(/(?:について|に関して)[、, ]*(?:(?:この|次の|各)?(?:記述|文|説明)(?:そのもの)?[はが])?(?:正しい|適切な|適切|妥当な|妥当)(?:説明|記述)?$/u,'')
   .replace(/(?:として|について|に関して)[、, ]*$/u,'')
   .replace(/(?:[はが](?:正しく|適切に)述べられている|[はが](?:正しい|適切)|として(?:、)?(?:正しい記述|正しい説明|正しい|適切)|に照らして正しい|に合う|に当てはまる)$/u,'')
   .replace(/(?:は正しく対応している|は対応している|は合っている)$/u,'の対応')
   .replace(/を(?:正しく)?(?:対応させている|結びつけている)$/u,'の対応')
   .replace(/を(?:正しく)?説明している$/u,'')
   .replace(/^日本国憲法に、その内容が明文で規定されている$/u,'日本国憲法の明文規定')
   .replace(/^次の特徴は(.*)$/u,'$1')
   .replace(/^次の事例では、(.*)が生じている$/u,'$1の該当性')
   .replace(/(?:[はが](?:どれ|どこ|何|どういう仕組み)(?:だった|である)?|(?:を|が)指す|になっている|といえる|と結び付けてよい)$/u,'')
   .replace(/^(?:この|次の|各)(?:記述|文|説明|候補)(?:は|が)[、, ]*/u,'')
   .replace(/(?:において|のうち|として|について|に関して)[、, ]*$/u,'')
   .replace(/[、, ]+$/u,'').trim();
  // Only discard a clean topical question when the whole topic is already
  // named by the graded proposition. Dates, data and actual scenarios stay.
  if(!topic||emptyCheck.test(topic))continue;
  if(isAlternate&&!/[\d０-９]/u.test(topic)&&String(statement).includes(topic))continue;
  topics.push('観点：'+topic);
 }
 return [...info,...topics].join('\n');
}
export function seikeiDisplayedQuestion(q,isAlternate=Boolean(q?.originalQuestion?.choiceVariant)){
 const cp=q?.choicePractice;
 const statement=cp?.statement??q?.prompt;
 const context=cp?.context?.trim()??'';
 if(!cp||q.matching||q.choices?.[0]!=='○ 正しい'||q.choices?.[1]!=='× 誤り'){
  return {statement,context,label:'原題の資料・設問',trueFalse:false};
 }
 const ordinal=ordinalDisplay(q,isAlternate,statement);if(ordinal)return ordinal;
 if(judicialReviewFamilies.test(q.id)){
  return {statement:isAlternate?statement:'「'+statement.replace(/[。．]$/,'')+'」は、裁判所が違憲審査権を積極的に行使すべきだという立場を支える根拠である。',context:'',trueFalse:true};
 }
 if(cp.id===diversificationId){
  const action=diversificationCases[Number(cp.index)-1]??statement.replace(/[。．]$/u,'');
  return {statement:isAlternate?statement:'A社が'+action+'ことは、自社の事業分野を増やす再編（多角化）に当たる。',
   context:isAlternate?'':'A社は既存の基幹事業を中心に複数の事業を行っている。',
   label:'判定に使う前提・資料',trueFalse:true};
 }
 const premise=isAlternate&&coveredAlternate.test(q.id)?'':neutralSeikeiContext(context,statement,isAlternate);
 return {statement,context:premise,label:'判定に使う前提・資料',trueFalse:true};
}

const ordinalFamilies = {
 "2014-follow-q17": [
  "マイクロエレクトロニクスによる工場・事務の自動化",
  "鉄鋼などの重工業の発展と、企業の大規模化・株式会社化",
  "繊維産業の機械化",
  "耐久消費財の大量生産・大量消費"
 ],
 "2020-follow-q27": [
  "環境基本法の制定",
  "環境省の発足",
  "公害対策基本法の制定",
  "循環型社会形成推進基本法の制定"
 ],
 "2015-follow-q25": [
  "環境庁の発足",
  "公害対策基本法の制定",
  "日本の京都議定書批准",
  "環境基本法の制定"
 ],
 "2015-follow-q36": [
  "国会による改正の発議",
  "天皇による公布",
  "国会議員による改正原案の提出",
  "国民投票による承認"
 ],
 "2017-follow-q14": [
  "地方分権一括法の成立",
  "平成の大合併で市町村数が1,700台に減少",
  "戦後初の知事公選",
  "革新自治体の広がり"
 ],
 "2015-main-q5": [
  "税率3％の消費税導入",
  "地方分権一括法の施行",
  "シャウプ勧告",
  "戦後初の特例国債発行"
 ],
 "2015-follow-q22": [
  "日本の三公社の民営化",
  "米国のニューディール政策",
  "日本の国民所得倍増計画",
  "英国のベヴァリッジ報告に基づく社会保障改革"
 ],
 "2015-main-q18": [
  "日本の障害者権利条約批准",
  "児童福祉法の制定",
  "アイヌ文化振興法の制定",
  "公害健康被害補償法の制定"
 ],
 "2020-follow-q22": [
  "ソ連のアフガニスタン侵攻",
  "キューバ危機",
  "ジュネーブ四巨頭会談",
  "全欧安全保障協力会議の発足"
 ],
 "2015-follow-q15": [
  "日本の郵政民営化",
  "日本版金融ビッグバンの開始",
  "日本の変動相場制への移行",
  "コメのミニマム・アクセス受入れ合意"
 ],
 "2018-main-q21": [
  "GATT発効",
  "WTO発足",
  "ケネディ・ラウンド妥結",
  "ドーハ・ラウンド開始"
 ],
 "2017-main-q32": [
  "EEC発足",
  "ECB設立",
  "ユーロ紙幣・硬貨の流通開始",
  "EU発足"
 ],
 "2013-main-q32": [
  "ウルグアイ・ラウンドの妥結",
  "GATT発効",
  "日本初のEPA発効",
  "第1回UNCTAD総会"
 ]
};
const altEvent={'2014-follow-q17-tf-4':0,'2015-main-q5-tf-1':3,'2015-main-q18-tf-3':3,'2020-follow-q22-tf-4':1};
function ordinalDisplay(q,alt,statement){
 const id=q.id.replace(/^s-center-seikei-/,''); const m=/^(.+)-tf-([1-4])$/.exec(id);const values=m&&ordinalFamilies[m[1]]; if(!values)return null;
 if(alt&&!(id in altEvent))return {statement,context:'',trueFalse:true};
 const index=alt?altEvent[id]:Number(m[2])-1,n=m[1]==='2020-follow-q27'?2:3;
 const order=m[1]==='2015-follow-q36'?'手続が行われる順':'年代の古い順';
 return {statement:'この4つを'+order+'に並べると、'+n+'番目に来るのは「'+values[index]+'」である。',context:values.map(t=>'・'+t).join('\n'),label:'比較する4項目（順不同）',trueFalse:true};
}
