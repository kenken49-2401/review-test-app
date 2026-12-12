// All exercises use connected, neutral C/O graphs with at most one ring.
const valence = { C: 4, O: 2 };
const ends = (graph, i) => graph.bonds.filter(([a,b]) => a === i || b === i);
const other = ([a,b], i) => a === i ? b : a;
function free(graph, i) {
  return valence[graph.atoms[i][0]] - ends(graph, i).reduce((n, bond) => n + bond[2], 0);
}
const sub = n => n === 1 ? '' : String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
export function formula(graph) {
  const c = graph.atoms.filter(([symbol]) => symbol === 'C').length;
  const h = graph.atoms.reduce((n, _, i) => n + free(graph, i), 0);
  const o = graph.atoms.length - c;
  return (c ? 'C' + sub(c) : '') + (h ? 'H' + sub(h) : '') + (o ? 'O' + sub(o) : '');
}

// Peel branches to identify the ring. Both Kekulé forms of benzene are equivalent.
function adjacency(g) {
  const ring = new Set(g.atoms.keys());
  for (let size = -1; size !== ring.size;) {
    size = ring.size;
    for (const i of ring) {
      if (ends(g,i).filter(b => ring.has(other(b,i))).length < 2) ring.delete(i);
    }
  }
  const benzene = ring.size === 6 && [...ring].every(i => g.atoms[i][0] === 'C' &&
    ends(g,i).filter(b => ring.has(other(b,i))).map(b => b[2]).sort().join('') === '12');
  const matrix = g.atoms.map(() => g.atoms.map(() => 0));
  for (const [a,b,n] of g.bonds) matrix[a][b] = matrix[b][a] = benzene && ring.has(a) && ring.has(b) ? 1.5 : n;
  return matrix;
}
export function equivalent(g, target) {
  if (!g?.atoms || g.atoms.length !== target.atoms.length || g.bonds.length !== target.bonds.length ||
      formula(g) !== formula(target)) return false;
  const a = adjacency(g), b = adjacency(target);
  const signature = (graph, matrix, i) => graph.atoms[i][0] + ':' + matrix[i].map((v,j) =>
    v ? graph.atoms[j][0] + v : '').filter(Boolean).sort().join(',');
  const candidates = a.map((_,i) => b.map((_,j) => j).filter(j =>
    signature(g,a,i) === signature(target,b,j)));
  const mapped = new Map(), used = new Set();
  function search() {
    if (mapped.size === a.length) return true;
    let best;
    for (const i of a.keys()) {
      if (mapped.has(i)) continue;
      const options = candidates[i].filter(j => !used.has(j) &&
        [...mapped].every(([x,y]) => a[i][x] === b[j][y]));
      if (!options.length) return false;
      if (!best || options.length < best.options.length) best = { i, options };
    }
    for (const j of best.options) {
      mapped.set(best.i,j);
      used.add(j);
      if (search()) return true;
      mapped.delete(best.i);
      used.delete(j);
    }
    return false;
  }
  return search();
}

function node(tag, cls, label) {
  const el = document.createElement(tag);
  el.className = cls;
  if (label) el.textContent = label;
  return el;
}
function control(text, action, cls = 'secondary') {
  const el = node('button', cls, text);
  el.type = 'button';
  el.onclick = action;
  return el;
}
export function ringGraph(n, aromatic = false) {
  const atoms = [], bonds = [];
  const radius = 0.5 / Math.sin(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const angle = i * 2 * Math.PI / n;
    atoms.push(['C', radius * Math.cos(angle), radius * Math.sin(angle)]);
    bonds.push([i, (i+1)%n, aromatic && i%2 === 0 ? 2 : 1]);
  }
  return { atoms, bonds, selected: 0 };
}

function draw(g, select, cycle) {
  const wrap = node('div','mol-scroll');
  const board = node('div','mol-board');
  wrap.append(board);
  const xs = g.atoms.map(a => a[1]), ys = g.atoms.map(a => a[2]);
  const unit = select ? 74 : 59;
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const width = (Math.max(...xs)-minX)*unit + 62;
  const height = (Math.max(...ys)-minY)*unit + 62;
  board.style.width = width + 'px';
  board.style.height = height + 'px';
  const coords = g.atoms.map(([,x,y]) => [(x-minX)*unit+31, (y-minY)*unit+31]);
  function put(el,x,y) {
    el.style.left = x+'px';
    el.style.top = y+'px';
    board.append(el);
  }
  for (const [i,j,n] of g.bonds) {
    const [x,y] = coords[i], [u,v] = coords[j];
    const line = cycle ? control('', () => cycle(i,j), 'mol-bond') : node('span','mol-bond');
    line.style.width = Math.hypot(x-u,y-v)+'px';
    line.style.transform = 'translate(-50%,-50%) rotate('+Math.atan2(v-y,u-x)+'rad)';
    line.setAttribute('aria-label', (i+1)+'番と'+(j+1)+'番の'+['','単','二重','三重'][n]+'結合');
    for (let k=0; k<n; k++) line.append(node('span','mol-line'));
    put(line,(x+u)/2,(y+v)/2);
  }
  g.atoms.forEach(([symbol],i) => {
    const h = free(g,i);
    const text = symbol + (h ? 'H'+sub(h) : '');
    const atom = select ? control(text, () => select(i), 'mol-atom') : node('span','mol-atom',text);
    atom.dataset.element = symbol;
    if (select) {
      atom.setAttribute('aria-label',(i+1)+'番 '+text);
      atom.setAttribute('aria-pressed',String(g.selected === i));
    }
    put(atom,...coords[i]);
  });
  return wrap;
}

// Prefer a zigzag chain, leaving room for branches and ring substituents.
function nextPoint(g) {
  const [,x,y] = g.atoms[g.selected];
  const neighbours = ends(g,g.selected).map(b => g.atoms[other(b,g.selected)]);
  let best = null;
  for (let k=0; k<12; k++) {
    const t = (k-1)*Math.PI/6;
    const dx = Math.cos(t), dy = Math.sin(t);
    const separation = Math.min(...g.atoms.filter((_,i) => i !== g.selected)
      .map(([,u,v]) => Math.hypot(x+dx-u,y+dy-v)));
    const score = Math.min(1.7,separation)*4 + dx - Math.abs(dy)*0.3 -
      neighbours.reduce((s,[,u,v]) => s + Math.abs(dx*(u-x)+dy*(v-y)+0.5),0);
    if (!best || score > best.score) best = { score, point: [x+dx,y+dy], separation };
  }
  return best.separation < 0.8 ? null : best.point;
}

export function structureEditor(initial, save, submit) {
  const fieldset = node('fieldset','mol-editor');
  const form = node('div','mol-form');
  form.append(fieldset);
  const undo = [];
  let g = initial || { atoms: [], bonds: [], selected: 0 };
  const status = node('p','muted');
  status.setAttribute('role','status');
  function change(next) {
    undo.push(g);
    g = next;
    refresh();
  }
  function add(symbol) {
    if (g.atoms.length >= 30) return status.textContent = '原子は30個までです。';
    const i = g.atoms.length;
    const xy = i ? nextPoint(g) : [0,0];
    if (!xy) return status.textContent = '空きがありません。別の原子から伸ばしてください。';
    change({ atoms:[...g.atoms,[symbol,...xy]], bonds:i ? [...g.bonds,[g.selected,i,1]] : [], selected:i });
  }
  function select(i) {
    g = { ...g, selected:i };
    refresh();
  }
  function cycle(a,b) {
    const bonds = g.bonds.map(([i,j,n]) => {
      if (i !== a || j !== b) return [i,j,n];
      return [i,j,n < 3 && free(g,i) && free(g,j) ? n+1 : 1];
    });
    if (bonds.every((b,i) => b[2] === g.bonds[i][2])) {
      status.textContent = '原子の結合数が上限です。ほかの結合を減らしてください。';
      return;
    }
    change({ ...g, bonds });
  }
  function refresh() {
    save(g);
    const filled = g.atoms.length > 0;
    const bar = node('div','mol-tools');
    for (const symbol of ['C','O']) {
      const item = control('＋ '+symbol, () => add(symbol));
      item.disabled = filled && !free(g,g.selected);
      bar.append(item);
    }
    const back = control('戻す', () => { g = undo.pop(); refresh(); });
    back.disabled = !undo.length;
    const clear = control('消去', () => change({ atoms:[], bonds:[], selected:0 }));
    clear.disabled = !filled;
    bar.append(back,clear);
    const help = node('p','muted','環があれば最初に選択。原子を選んで C・O を追加し、線を押して結合を変更。H は自動です。');
    fieldset.replaceChildren(help,bar);
    if (filled) {
      const view = draw(g,select,cycle);
      fieldset.append(view);
      const active = view.querySelector('[aria-pressed=true]');
      view.scrollLeft = active.offsetLeft - view.clientWidth/2;
      view.scrollTop = active.offsetTop - view.clientHeight/2;
    } else {
      const rings = node('div','mol-tools');
      for (const n of [3,4,5,6]) rings.append(control(n+'員環', () => change(ringGraph(n))));
      rings.append(control('ベンゼン環', () => change(ringGraph(6,true))));
      fieldset.append(rings);
    }
    status.textContent = filled ? '入力中　'+formula(g) : '最初の原子か環を選択';
    const check = control('構造を採点', () => submit(g),'primary');
    check.disabled = !filled;
    fieldset.append(status,check);
  }
  refresh();
  return { form, fieldset, showResult() {
    if (g.atoms.length) fieldset.replaceChildren(node('strong','','あなたの構造　'+formula(g)),draw(g));
    else fieldset.hidden = true;
  }};
}
export function solution(graph) { return draw(graph); }
