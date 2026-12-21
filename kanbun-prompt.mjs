// Indexes count Unicode code points from zero, including printed punctuation.
export function renderKanbunPrompt(heading, question) {
  const notation = question?.kanbunNotation;
  if (!notation || typeof question.prompt !== 'string' || !Array.isArray(notation.targets)) return false;
  const glyphs = Array.from(question.prompt), marked = new Set(notation.targets);
  const valid = i => Number.isInteger(i) && i >= 0 && i < glyphs.length;
  const points = notation.marks ?? {};
  if (!glyphs.length || !marked.size || ![...marked].every(valid) ||
    Object.entries(points).some(([i, v]) => !/^(0|[1-9]\d*)$/.test(i) || !valid(Number(i)) ||
       typeof v !== 'string' || !/^[レ一二三四五上下中甲乙丙丁天地人㆑-㆟]{1,3}$/u.test(v))) return false;
  const doc = heading.ownerDocument, block = doc.createElement('span');
  block.className = 'kanbun-columns'; block.lang = 'ja';
  glyphs.forEach((g,i) => {
    const cell = doc.createElement(marked.has(i) ? 'strong' : 'span');
    cell.className = 'kanbun-cell'; cell.append(g);
    if (points[i]) {
      const mark=doc.createElement('small'); mark.className='kanbun-point';
      mark.textContent=points[i]; cell.append(mark);
    }
    block.append(cell);
  });
  heading.classList.add('kanbun-prompt');heading.lang='ja';
  heading.replaceChildren(block);
  return true;
}
