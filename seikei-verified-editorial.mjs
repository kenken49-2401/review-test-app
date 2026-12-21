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


// Independent evidence from original prompt + answer image pairs; p.61 is a full-page scan.
const laterTranscriptions={
 's-workbook-261204-theme-35-q3': [44,2,1,'超過しが一致',
   '完全競争市場で、供給量が需要量を上回ると、価格が均衡価格まで上昇して需要と供給が一致する。正か誤か。',
   '×\nこの状態は超過供給。売れ残りが出るため売り手は値下げし、需要量が増え供給量が減る。均衡に近づくときの価格は上昇ではなく下落。'],
 's-workbook-261204-theme-36-q10': [46,4,0,'飛んで部経済',
   '近くの養蜂場から飛んできたミツバチが果樹を受粉させ、果樹園の収穫が増えるのは外部経済の例である。正か誤か。',
   '○\n果樹園は受粉サービスを買わなくても、養蜂の結果として収穫の利益を得る。市場で対価を払うことなく第三者に便益が及ぶのが外部経済。'],
 's-workbook-261204-theme-39-q7': [50,8,0,'「渡り」',
   'バブル崩壊後、大量の不良債権を抱えた銀行が企業への融資を抑えたことは、「貸し渋り」として批判された。正か誤か。',
   '○\n貸し渋りは、借りる需要があっても銀行が新しい融資を控えること。既に貸した資金の早期返済を求める「貸し剝がし」とは違う。'],
 's-workbook-261204-theme-40-q10': [52,2,0,'件が変わらなければ',
   '海外から受け取る利子や配当が増えた場合、他の条件が同じならGNIは増えるがGDPは変わらない。正か誤か。',
   '○\n増えたのは居住者が海外から受け取った所得。国内で新たに生産した分ではないためGDPは変わらないが、GNIには海外との第一次所得の受け払いの差額が加わる。'],
 's-workbook-261204-theme-47-q11': [61,1,1,'日本は194人口にめる',
   '日本では1994年に65歳以上の人口割合が14％を超え、「高齢化社会」に入った。正か誤か。',
   '×\nこの教材の区分では、65歳以上が7％を超えた段階を「高齢化社会」、14％を超えた段階を「高齢社会」という。1994年は14.1％なので、正しくは高齢社会。日本は1970年に7.1％に達していた。'],
};
// Matched visually to the corresponding workbook-dec04 prompt and answer images.
// Amend only our previously inaccurate transcription, never the source assets.
export function applyVerifiedWorkbookTranscription(sections){
  return sections.map(section=>({...section,questions:section.questions.map(q=>{
    const w=q.workbook;
    const edit=laterTranscriptions[q.id];
    if(edit){
      const [page,index,answer,before,prompt,answerText]=edit;
      if(w?.page===page&&w.index===index&&q.answer===answer&&q.prompt.includes(before))return {...q,prompt,workbook:{...w,answerText}};
    }
    // 2008 SNA §2.144, as published in the Cabinet Office translation.
    if(q.id==='s-photoquiz-261207-8279-q4'&&q.sampleAnswer==='NNP（国民純生産）'&&q.prompt==='GNIから固定資本減耗を差し引いた指標は？')
      return {...q,sampleAnswer:'NNI（国民純所得）',explanation:q.explanation+' 国民総所得（GNI）は減耗を含むので、設備や建物などの価値が減った分を引くと国民純所得（NNI）になる。旧来の国民総生産（GNP）を基準に「純生産」を表す呼び方がNNPで、現行の所得ベースであるこの設問の答えはNNI。'};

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
