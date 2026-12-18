import tables from './seikei-material-data.mjs';
const el = (name, text) => { const node=document.createElement(name); if(text!=null) node.textContent=text;return node; };
export function renderChoiceMaterial(cp) {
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
export const renderSeikeiContext = question => renderChoiceMaterial(question?.choicePractice);
