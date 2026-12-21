import tables from './seikei-material-data.mjs';
import figures from './seikei-figure-data.mjs?v=1';
import {renderSeikeiFlow,flowChoiceLabels} from './seikei-flow-diagrams.mjs?v=1';
const el = (name, text) => { const node=document.createElement(name); if(text!=null) node.textContent=text;return node; };
export function renderChoiceMaterial(cp,q) {
  const flow=renderSeikeiFlow(cp,q);
  if(flow) return flow;
  if (cp?.id === 's-center-seikei-2019-main-q30') {
    const section=el('figure');
    section.className='seikei-fiscal-chart';
    section.style.margin='0';
    section.append(el('figcaption','国の一般会計決算：国債発行額と税収額（1982〜2015年度）'));
    const chart=el('img');
    chart.src=new URL('./seikei-2019-q30-chart.svg',import.meta.url).href;
    chart.alt='各年度の赤字国債と建設国債の発行額を積み上げた棒グラフと、税収額の折れ線グラフ。単位は兆円。';
    chart.width=570;chart.height=333;
    chart.style.cssText='display:block;width:100%;max-width:570px;height:auto;border-radius:4px';
    const legend=el('p','濃い棒：赤字国債　薄い棒：建設国債　折れ線：税収額');
    legend.style.margin='0.35rem 0';
    const source=el('a','出典：2019年度センター試験の図をもとに再作図（元資料：財務省）');
    source.href='https://edu.chunichi.co.jp/site_home/center/pdf/2019rinri-seikei_q.pdf#page=31';
    source.target='_blank';source.rel='noopener noreferrer';
    section.append(chart,legend,source);
    return section;
  }
  const diagram=cp&&figures[cp.id];
  if(diagram){
    const figure=el('figure');figure.className='seikei-source-figure';figure.style.cssText='margin:0;min-width:0';
    const caption=el('figcaption',diagram.caption);caption.style.cssText='white-space:pre-line;margin:0 0 .65rem;line-height:1.6';figure.append(caption);
    if(q?.graphGuide?.terms?.length){
      const guide=el('section');guide.className='seikei-graph-candidates';
      guide.style.cssText='margin:0 0 .7rem;line-height:1.5';
      const ul=el('ul');ul.style.cssText='margin:.2rem 0;padding-inline-start:1.5rem';
      for(const term of q.graphGuide.terms)ul.append(el('li',term));
      guide.append(el('strong',q.graphGuide.labels+'の候補（順不同）'),ul);figure.append(guide);
    }
    const [x1,y1,x2,y2]=diagram.box,dx=x2-x1,dy=y2-y1,[w,h]=diagram.size;
    const frame=el('div');frame.style.cssText='position:relative;overflow:hidden;background:#fff;border-radius:6px;width:100%;max-width:760px;aspect-ratio:'+(w*dx)+' / '+(h*dy);
    const img=el('img');img.src=new URL('./'+diagram.path,import.meta.url).href;img.alt='原題の図・グラフ（軸・凡例を含む）';img.style.cssText='position:absolute;display:block;max-width:none;height:auto;width:'+(10000/dx)+'%;left:'+(-100*x1/dx)+'%;top:'+(-100*y1/dy)+'%;';img.decoding='async';
    frame.append(img);figure.append(frame);
    const source=el('a','出典：センター試験の原図（出典ページを開く）');source.href=new URL('./'+diagram.path,import.meta.url).href;source.target='_blank';source.rel='noopener noreferrer';source.style.cssText='font-size:.8rem;display:inline-block;margin-top:.4rem';figure.append(source);return figure;
  }
  const spec=cp && tables[cp.id];
  if (!spec || (cp.tableContext??cp.context)!==spec[0]) return null;
  if (!document.querySelector('link[data-seikei-material-tables]')) {
    const css=el('link');css.rel='stylesheet';css.href=new URL('./seikei-material-tables.css',import.meta.url).href;css.dataset.seikeiMaterialTables='';document.head.append(css);
  }
  const [,before,caption,columns,rows,after]=spec, section=el('div'),scroll=el('div'),table=el('table');
  section.className='seikei-mt';section.lang='ja';if(before)section.append(el('p',before));
  scroll.className='seikei-mt-scroll';scroll.setAttribute('role','region');scroll.setAttribute('aria-label',caption);scroll.tabIndex=0;
  table.append(el('caption',caption));const heading=table.createTHead().insertRow();
  for(const label of columns){const th=el('th');th.scope='col';const parts=label.match(/^(.{1,6})(（.{1,7}）)$/u);
    if(parts){th.append(el('span',parts[1]),el('wbr'),el('span',parts[2]));th.className='seikei-mt-groups';}else th.textContent=label;heading.append(th);}
  const body=table.createTBody();
  for(const cells of rows){const tr=body.insertRow();cells.forEach((v,i)=>{const td=el(i?'td':'th',v);
    if(!i){td.scope='row';if(v.length<=5)td.className='seikei-mt-short';}
    if(/^(?:約|[−＋+-])?\d[\d,.％%年月度末頃歳万人円倍～〜−＋台弱強超（）\s-]*$/u.test(v))td.className='seikei-mt-num';tr.append(td);});}
  scroll.append(table);section.append(scroll);if(after&&!cp.tableContext)section.append(el('p',after));return section;
}
export const renderSeikeiContext = question => renderChoiceMaterial(question?.choicePractice,question);

// Source-provided choice descriptions not visible in an extracted table/figure.
// Keep the original marker, answer index, and archived choice data intact.
const choiceTextBySource=Object.freeze({
 's-center-seikei-2019-follow-q25':{
  'ア':'自治体の借入。発行を増やしすぎないよう注意が必要。',
  'イ':'国税を原資に自治体間の財政格差を調整する、使い道が指定されない財源。',
  'ウ':'自治体が発行した債券の元金と利子の支払い。',
  'エ':'職員数の削減などで抑えられる経費。'
 },
 's-center-seikei-2014-follow-q5':{
  'ア':'X国とY国の自由貿易協定（FTA）',
  'イ':'発展途上国Xへの特恵関税',
  'ウ':'3か国間の最恵国待遇'
 },
 's-center-seikei-2014-follow-q10':{
  'ア':'日本（EPA相手国との貿易）',
  'イ':'米国（当時のNAFTA相手国との貿易）',
  'ウ':'ドイツ（EU相手国との貿易）'
 }
});
export function seikeiChoiceLabel(q,choice){
 const id=q?.choicePractice?.id;
 const description=(flowChoiceLabels(id)??choiceTextBySource[id])?.[choice];
 return description?choice+'：'+description:choice;
}
