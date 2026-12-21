// Optional, post-answer teaching text. These keys do not identify attempts or grade answers.
export function statementKey(q) {
  const fields=[q.prompt??null,q.answer??null,q.choices??null,q.sampleAnswer??null,q.choicePractice?.context??q.context??''];
  if(q.answerFields||q.choiceSet||q.workbook?.answerText) fields.push((q.answerFields??[]).map(x=>[x.label,x.answer]),q.answerVariants??[],q.choiceSet?.options??[],q.choiceSet?.answers??[],q.workbook?.answerText??null);
  const value=JSON.stringify(fields);
  let h=2166136261; for (const c of value) h=Math.imul(h^c.codePointAt(0),16777619);
  return (h>>>0).toString(16).padStart(8,'0');
}
export function principleFor(pack,q){
  if(pack?.version!==1||!q||!Object.hasOwn(pack.items??{},q.id))return null;
  const text=pack.items[q.id]?.[statementKey(q)];
  return typeof text==='string'&&text.trim()?text:null;
}
export function appendPrinciple(target,text,el){
  if(!text)return;
  const box=el('section',null,'seikei-principle');
  box.append(el('h3','なぜそうなる？'),el('p',text));target.append(box);target.hidden=false;
}
