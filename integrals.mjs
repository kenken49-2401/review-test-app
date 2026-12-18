export const integralTitle = 'ヨビノリ 今週の積分';
export function integralSection(pages) {
  if (pages.length !== 100 || !pages.every(pair => pair.length === 2 && pair.every(([w,s]) => w > 0 && s.startsWith('iVBOR')))) throw Error('Incomplete formulas');
  return { id:'s-integral100', title:'今週の積分 100問', collection:integralTitle,
    questions:pages.map((integral,i) => ({
      id:'s-integral100-q'+(i+1), number:i+1, integral, kind:'integral', language:'ja',
      prompt:'今週の積分　第'+(i+1)+'問', sampleAnswer:'原本の解答',
      instruction:'式を入力して自己採点。指数は ^、分数は / で入力できます。'
    })) };
}

const corrections = {
  17:['−log|x+1| + ½ log(x²+1) + C','被積分関数は −1/(x+1) + x/(x²+1) です。'],
  18:['2 log|x/(x+1)| + 1/(x+1) + C','部分分数に分けると 2/x − 2/(x+1) − 1/(x+1)² です。'],
  22:['sin x/(2 cos² x) + ¼ log((1+sin x)/(1−sin x)) + C','部分積分で現れる項は tan x/(2 cos x) です。'],
  24:['x·2^x/log 2 − 2^x/(log 2)² + C','2^x を積分するたびに log 2 で割ります。'],
  26:['log|tan x| + C','微分すると (1/cos² x)/tan x = 1/(sin x cos x) です。'],
  94:['2 log 2 − 3/4','上端は e²。t = log x と置くと、1 から 2 まで t log t を積分します。']
};

export function formula(q,side,el) {
  const [width,data] = q.integral[side];
  const img = el('img',null,'integral-image');
  img.src='data:image/png;base64,'+data;
  img.style.width=width*0.45+'px';
  img.alt=q.prompt+(side?' の原本解答':' の問題式');
  return img;
}

export function solutionPanel(example,q,el) {
  const correction=corrections[q.number];
  if (correction) example.append(el('h3','解答の訂正'),el('strong',correction[0]),el('p',correction[1]));
  example.append(el('h3',correction?'原本の解答（誤植あり）':'原本の解答'),formula(q,1,el));
}

export function mathKeys(input,button,el) {
  const keys=el('div',null,'integral-keys');
  for (const key of ['x','²','^()','()/()','√()','π','e^()','log()','sin()','cos()','tan()','| |','+ C','←','→']) {
    keys.append(button(key,()=>{
      const a=input.selectionStart,b=input.selectionEnd;
      input.focus();
      if (key==='←'||key==='→') {
        const cursor=key==='←'?Math.max(0,a-1):b+1;
        input.setSelectionRange(cursor,cursor);
        return;
      }
      const insert=key==='| |'?'||':key;
      const offset=insert.indexOf('(')+1 || (insert==='||'?1:insert.length);
      const wrap=offset<insert.length;
      const selected=wrap?input.value.slice(a,b):'';
      input.setRangeText(insert.slice(0,offset)+selected+insert.slice(offset),a,b);
      const cursor=a+offset+selected.length+(key==='()/()'&&selected?3:0);
      input.setSelectionRange(cursor,cursor);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    },'secondary'));
  }
  return keys;
}

const key='integral100-draft-v1';
export function readRun(questions) {
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if (!saved) return;
    const byId=new Map(questions.map(q=>[q.id,q]));
    const list=saved.ids.map(id=>byId.get(id));
    if (!list[saved.position] || !list.every(Boolean)) return;
    const answers=new Map(saved.answers);
    const outcomes=new Map([...answers].map(([i,r])=>[i,r===true]));
    const missed=list.filter((_,i)=>outcomes.get(i)===false);
    return { questions:list,title:saved.title,position:saved.position,answers,outcomes,missed,
      correct:answers.size-missed.length,drafts:new Map(saved.drafts),revealed:new Set(saved.revealed),
      solveTime:new Map(saved.solveTime),elapsedMilliseconds:saved.elapsedMilliseconds };
  } catch { return null; }
}

export function saveRun(s) {
  if (!s?.integralRun) return true;
  try {
    if (s.answers.size===s.questions.length) {
      localStorage.removeItem(key);
      s.integralRun=false;
    } else localStorage.setItem(key,JSON.stringify({
      ids:s.questions.map(q=>q.id),position:s.questions[s.position] ? s.position : s.questions.findIndex((_,i)=>!s.answers.has(i)),title:s.title,answers:[...s.answers],
      drafts:[...s.drafts],revealed:[...s.revealed],solveTime:[...s.solveTime],
      elapsedMilliseconds:s.elapsedMilliseconds+(s.activeSince===null?0:performance.now()-s.activeSince)
    }));
    return true;
  } catch { return false; }
}
