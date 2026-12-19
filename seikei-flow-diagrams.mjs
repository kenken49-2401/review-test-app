// Redrawn from the indicated pages of the original exams. Letters label
// flows, not answers; both colors and question-bank indices are independent.
const headingBox = [120, 13, 90, 39];
const leftBox = [8, 147, 90, 39];
const rightBox = [232, 147, 90, 39];
const triangleLines = ['M36 147L127 55','M150 54L62 143','M266 147L180 56',
  'M203 54L291 144','M99 159H228','M231 176H103'];

const flows = {
  's-center-seikei-2012-follow-q11': {
    name: '経済主体間の取引',
    source: '2012年度追試験・第2問 問1',
    page: 10,
    viewHeight: 196,
    boxes: [[...headingBox,'政府'],[...leftBox,'X'],[...rightBox,'Y']],
    arrows: triangleLines,
    badges: [[4,163,158,'A'],[3,244,96,'B']],
    note: 'X・Yには家計と企業が一つずつ入ります。',
    description: '政府を上、Xを左、Yを右に配置。すべての組の間に往復の矢印があり、AはXからY、Bは政府からYへ向かう。',
    choices: {
      'ア':'商品・サービスの代金を払い、労働力・土地・資本を提供する。',
      'イ':'納税し、労働力を提供する。',
      'ウ':'商品・サービスの代金を払い、補助金を交付する。'
    },
  },
  's-center-seikei-2010-main-q25': {
    name: '三つの経済主体とお金の流れ',
    source: '2010年度本試験・第4問 問1',
    page: 19,
    viewHeight: 196,
    boxes: [[...headingBox,'X'],[...leftBox,'企業'],[...rightBox,'Y']],
    arrows: triangleLines,
    badges: [[0,83,99,'A'],[2,223,102,'B'],[5,166,176,'C']],
    note: 'X・Yには政府と家計が一つずつ入ります。',
    description: 'Xを上、企業を左、Yを右に配置。すべての組の間に往復の矢印があり、Aは企業からX、BはYからX、CはYから企業へ向かう。',
  },
  's-center-seikei-2020-main-q21': {
    name: '二国間貿易の決済',
    source: '2020年度本試験・第3問 問3',
    page: 19,
    viewHeight: 238,
    boxes: [[8,43,86,39,'甲銀行'],[236,43,86,39,'乙銀行'],
      [8,185,86,39,'輸出業者'],[236,185,86,39,'輸入業者']],
    headers: [[51,24,'X国'],[279,24,'Y国']],
    arrows: ['M95 55H232','M235 76H98','M29 83V181','M69 184V86',
      'M260 83V181','M298 184V87','M235 82L96 184','M95 203H232'],
    badges: [[0,165,55,'B'],[1,165,76,'代金決済'],[2,29,134,'A'],
      [3,71,149,'B・C'],[4,259,139,'B'],[5,299,139,'A'],[6,165,133,'C'],[7,165,203,'商品']],
    note: '銀行間の代金は複数の為替取引を相殺して決済します。Cは輸出業者の依頼で乙銀行から甲銀行に送られる場合もあります。',
    description: 'X国には甲銀行と輸出業者、Y国には乙銀行と輸入業者。Aは甲銀行から輸出業者、および輸入業者から乙銀行。Bは輸出業者から甲銀行、乙銀行、輸入業者へ順に流れる。Cは乙銀行から輸出業者、続いて甲銀行。代金決済は乙銀行から甲銀行、商品は輸出業者から輸入業者。',
  },
  's-center-seikei-2020-follow-q34': {
    name: '製品が販売されるまでの流れ',
    source: '2020年度追試験・第4問 問8',
    page: 25,
    viewHeight: 88,
    boxes: [[8,19,61,49,'A'],[91,19,63,49,'製造'],[176,19,63,49,'B'],[261,19,61,49,'販売']],
    arrows: ['M70 43H87','M155 43H172','M240 43H257'],
    badges: [],
    description: '左から右へ、A、製造、B、販売の順に矢印でつながる。',
  },
};

const svgNamespace='http://www.w3.org/2000/svg';
let figureSerial=0;
function svgTag(name, attributes, value) {
  const node=document.createElementNS(svgNamespace,name);
  for(const [key,attr] of Object.entries(attributes)) node.setAttribute(key,String(attr));
  if(value!=null) node.textContent=value;
  return node;
}
function label(x,y,value,size=18) {
  return svgTag('text',{x,y,'font-size':size,'font-weight':700,fill:'var(--ink)',
    'text-anchor':'middle','dominant-baseline':'central'},value);
}
export const flowChoiceLabels = id => flows[id]?.choices;

export function renderSeikeiFlow(cp,q){
  const spec=flows[cp?.id];
  if(!spec) return null;
  const h=(name,text,classes)=>{const n=document.createElement(name);if(text)n.textContent=text;if(classes)n.className=classes;return n;};
  const figure=h('figure',null,'seikei-source-figure seikei-flow');
  figure.style.cssText='margin:0;min-width:0;display:grid;gap:.45rem';
  figure.append(h('figcaption',spec.name));
  const svg=svgTag('svg',{viewBox:'0 0 330 '+spec.viewHeight,role:'img','aria-label':spec.description});
  svg.style.cssText='display:block;width:100%;max-width:430px;height:auto;background:var(--paper);border-radius:8px';
  const serial='seikei-flow-'+(++figureSerial);
  const defs=svgTag('defs',{});
  for(const kind of ['reference','support']) {
    const marker=svgTag('marker',{id:serial+'-'+kind,viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:8,markerHeight:8,markerUnits:'userSpaceOnUse',orient:'auto'});
    marker.append(svgTag('path',{d:'M0 0L8 4L0 8Z',fill:kind==='reference'?'var(--accent-dark)':'var(--muted)'}));defs.append(marker);
  }
  svg.append(defs);
  const annotated=new Set(spec.badges.map(b=>b[0]));
  spec.arrows.forEach((d,i)=>{
    const emphasized=annotated.has(i)||spec.badges.length===0;
    svg.append(svgTag('path',{d,fill:'none',stroke:emphasized?'var(--accent-dark)':'var(--muted)',
      'stroke-width':emphasized?2:1.6,'marker-end':'url(#'+serial+'-'+(emphasized?'reference':'support')+')'}));
  });
  for(const [x,y,w,height,value] of spec.boxes){
    svg.append(svgTag('rect',{x,y,width:w,height,rx:8,fill:'var(--white)',stroke:'var(--accent)', 'stroke-width':1.4}),
      label(x+w/2,y+height/2,value));
  }
  for(const [x,y,value] of spec.headers??[])svg.append(label(x,y,value,16));
  for(const [,x,y,value] of spec.badges){
    const width=Math.max(23,value.length*13+8);
    svg.append(svgTag('rect',{x:x-width/2,y:y-10,width,height:20,rx:6,fill:'var(--accent-soft)'}),label(x,y,value,14));
  }
  figure.append(svg);
  if(spec.note)figure.append(h('p',spec.note,'muted'));
  // The current A/B questions already spell out these candidates on the
  // buttons. Keep the legend only when reviewing an older grouped version.
  if(spec.choices&&(!q||q.matching||q.choices?.some(c=>c?.startsWith('○')))){
    const list=h('ul',null,'seikei-flow-legend');
    list.style.cssText='margin:0;padding-inline-start:1.4rem';
    for(const [symbol,text] of Object.entries(spec.choices))list.append(h('li',symbol+'：'+text));
    figure.append(list);
  }
  if(cp.url){
    const link=h('a','出典：'+spec.source+'（問題冊子）');
    link.href=cp.url.split('#')[0]+'#page='+spec.page;
    link.target='_blank'; link.rel='noopener noreferrer'; link.style.fontSize='.8rem';
    figure.append(link);
  }
  return figure;
}
