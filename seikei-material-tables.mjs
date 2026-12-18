import tables from './seikei-material-data.mjs';
const el = (name, text) => { const node=document.createElement(name); if(text!=null) node.textContent=text;return node; };
export function renderChoiceMaterial(cp) {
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
