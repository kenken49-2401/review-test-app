// Sort explicit reference labels only. A returned index always points into
// the original array; an answer, history entry, or override uses that index.
const kana = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const circled = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const anyLabel = '[A-Za-zＡ-Ｚａ-ｚァ-ヺｦ-ﾝ' + circled + ']';
const wrapped = new RegExp('^(?:[（(](' + anyLabel + ')[）)]|[【[](' + anyLabel + ')[】\\]])');
const punctuated = new RegExp('^(' + anyLabel + ')(?:[.．](?![\\d０-９])|[、:：)）]|\\s+)');
const bare = new RegExp('^' + anyLabel + '$');

function referenceRank(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  const parens = wrapped.exec(text);
  const label = bare.test(text) ? text
    : parens ? parens[1] ?? parens[2]
    : circled.includes(text[0]) ? text[0]
    : punctuated.exec(text)?.[1];
  if (!label) return null;
  const ordinal = circled.indexOf(label);
  if (ordinal >= 0) return { family:'circled', rank:ordinal };
  const normalized = label.normalize('NFKC').toUpperCase();
  const syllable = kana.indexOf(normalized);
  if (syllable >= 0) return { family:'kana', rank:syllable };
  const letter = alphabet.indexOf(normalized);
  return letter >= 0 ? { family:'letter', rank:letter } : null;
}

export function choiceDisplayOrder(values, labels) {
  const indices = values.map((_, index) => index);
  const ranks = (Array.isArray(labels) && labels.length === values.length ? labels : values).map(referenceRank);
  if (ranks.length < 2 || !ranks[0] || !ranks.every(r => r?.family === ranks[0].family)
      || new Set(ranks.map(r => r.rank)).size !== ranks.length) return indices;
  return indices.sort((a, b) => ranks[a].rank - ranks[b].rank);
}
