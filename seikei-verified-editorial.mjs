// Editorial alternate corrections. These entries do NOT rewrite originals,
// persisted scores, or the untouched registry used to restore older in-flight quizzes.
export const alternateCorrections = Object.freeze({
  's-center-seikei-2020-main-q1-tf-1': {
    before:'昔から権力が世襲されてきたことを根拠に従う支配。',
    fingerprint:'3059ce7f',
    answer:1,
    context:'ウェーバーの支配の三類型について、記述の正誤を判定する。',
    prompt:'昔から続く世襲の慣行を正当だと信じて従うのは、カリスマ的支配である。',
    explanation:'正しくは伝統的支配。従う理由は「昔からの慣行にかなっているから」であり、指導者個人に並外れた資質があると信じるカリスマ的支配とは違う。',
  },
  's-center-seikei-2020-main-q1-tf-3': {
    before:'指導者個人の超人的な才能に従う支配。',
    fingerprint:'f9d68f6a',
    answer:1,
    context:'ウェーバーの支配の三類型について、記述の正誤を判定する。',
    prompt:'指導者に並外れた資質があると信じ、その指導者個人に従うのは、合法的支配である。',
    explanation:'正しくはカリスマ的支配。従う理由が指導者個人の非凡さだから。合法的支配では、その人の個性ではなく、定められた規則と、その規則によって役職に与えられた権限を正当と認めて従う。',
  },
  's-center-seikei-2020-main-q1-tf-4': {
    before:'制定された規則に基づく役職に権威を認めて従う支配。',
    fingerprint:'11a13a48',
    answer:1,
    context:'ウェーバーの支配の三類型について、記述の正誤を判定する。',
    prompt:'制定された規則に基づき、役職に与えられた権限を正当だと認めて従うのは、伝統的支配である。',
    explanation:'正しくは合法的支配。従う理由が規則に従って与えられた権限だから。伝統的支配では、昔から続くしきたりそのものに正当性を認める。',
  },
  // Primary records: history.state.gov/historicaldocuments/frus1955-57v24/d29
  's-center-seikei-2010-main-q11-tf-3': {
    before:'ソ連のゴルバチョフは、米国との対立の中で平和共存を掲げた。',
    fingerprint:'150f5729',
    answer:1,
    prompt:'1956年2月のソ連共産党第20回大会で、西側諸国との平和共存を掲げたのはゴルバチョフである。',
    explanation:'この大会で平和共存を掲げたのはフルシチョフ。資本主義国と体制は異なっても、戦争が必ず起きるとは考えなかった。問われているのは1956年2月の大会であり、後年のゴルバチョフの外交が緊張緩和を目指したかどうかとは別。',
  },
  's-center-seikei-2018-follow-q2-tf-3': {
    before:'選挙区エの落選者は、当選者の得票数の8割に相当する票を得ている。',
    fingerprint:'2f55935e',
    answer:0,
    prompt:'選挙区エで落選したC党候補は、当選者の得票数の8割に当たる票を得ている。',
    explanation:'エの最多得票はB党の50票で、C党は40票で落選した。惜敗率はその区の当選者にどれだけ迫ったかを測るので、投票総数100ではなく当選者の50で割る。40÷50＝80％（8割）。',
  },
});

export function applyVerifiedEditorialAlternates(sections){
  return sections.map(s=>({...s,questions:s.questions.map(q=>{
    const r=alternateCorrections[q.id],v=q.choiceVariant;
    if(!r||!v||v.base!==r.fingerprint||v.prompt!==r.before||v.answer!==r.answer||q.answer!==1-r.answer)return q;
    return {...q,choiceVariant:{...v,prompt:r.prompt,explanation:r.explanation,...(r.context?{context:r.context}:{})}};
  })}));
}


// Matched visually to the corresponding workbook-dec04 prompt and answer images.
// Amend only our previously inaccurate transcription, never the source assets.
export function applyVerifiedWorkbookTranscription(sections){
  return sections.map(section=>({...section,questions:section.questions.map(q=>{
    const w=q.workbook;
    if(q.id==='s-workbook-261204-theme-20-q11'&&w?.page===25&&w.index===10&&q.answer===0&&
      q.prompt.includes('200人以上の有権者の暑名'))
      return {...q,prompt:q.prompt.replace('200人以上の有権者の暑名','2,000人以上の有権者の署名')};
    if(q.id==='s-workbook-261204-theme-35-q6'&&w?.page===44&&w.index===5&&q.answer===1&&w.answerText.includes('供給曲線が右方向'))
      return {...q,prompt:q.prompt.replace('時間あたりの金','時間あたりの賃金'),workbook:{...w,answerText:'×\n働く時間より余暇を優先すると、同じ時給でも働く人・時間が減る。労働供給曲線が左に動き、企業の労働需要が変わらなければ、標準的な需給モデルでは均衡賃金は上がり、雇用量は減る。「雇用量が増大する」が誤り。'}};
    if(q.id==='s-workbook-261204-theme-47-q2'&&w?.page===60&&w.index===2&&q.answer===1&&w.answerText.includes('大陸型の特徴は税負担'))
      return {...q,workbook:{...w,answerText:'×\n教科書の類型では英国・北欧型は公費の比重が高く、大陸欧州型は保険料の比重が高い。税を原資に広く給付を支える仕組みと、労使などの保険料を主な財源にする仕組みの違いで、実際の割合は国や制度、年によって異なる。'}};
    return q;
  })}));
}

// Migrate corrections only for unanswered positions; answered and archived
// items still resolve to the exact old presentation.
export function upgradePendingEditorialPicks(d,ids){
  if(d.endedAt||d.review||d.pos>=d.picks.length)return d;
  const answered=new Set([...(d.answers??[]),...(d.outcomes??[])].map(([i])=>i));
  let changed=false;
  const picks=d.picks.map(([id,prompt],i)=>{
    const edit=alternateCorrections[id],current=ids.get(id)?.choiceVariant;
    if(answered.has(i)||!edit||prompt!==edit.before||current?.prompt!==edit.prompt)return [id,prompt];
    changed=true;return [id,edit.prompt];
  });
  return changed?{...d,picks}:d;
}
