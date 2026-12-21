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
  // Original graph: exam-booklets/2011-main/20.webp, printed p.94.
  's-center-seikei-2011-main-q27-tf-3': {
    before:'図によると、売上の小さい方から80％までの製造業の企業が、全体の約90％の売上を占める。',
    fingerprint:'a0c978bf',answer:1,
    prompt:'製造業全体で、資本金の小さい方から数えて80％の企業が、売上高全体の約90％を占める。',
    explanation:'横軸は売上順ではなく、資本金の小さい企業から数えた累積企業数の割合。横の80％から製造業全体の点線をたどって縦の累積売上高を読むと約10％。約90％を占めるのは、残りの資本金が大きい側の約20％。',
    afterOriginal:'横軸は資本金の小さい順に並べたときの累積企業数の割合。横80％から製造業全体の点線まで進み、縦軸の累積売上高割合を読むと約10％。企業数の割合と売上高の割合は別。',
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
    return {...q,...(r.afterOriginal?{explanation:q.explanation+'\n\n'+r.afterOriginal}:{}),choiceVariant:{...v,prompt:r.prompt,explanation:r.explanation,...(r.context?{context:r.context}:{})}};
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
// The four exact printed answers were verified against workbook-dec04.
// Third-party primary references authorize the date/context qualifications:
// BoJ: https://www.boj.or.jp/about/education/oshiete/seisaku/b38.htm
// Berlin: https://history.state.gov/milestones/1953-1960/berlin-crises
// Poland: https://archiwa.gov.pl/wp-content/uploads/2022/03/Na_drodze_do_wolnosci_katalog_wystawy.pdf#page=191
// LDP: https://www.jimin.jp/news/information/207435.html
const lastWorkbookCorrections={
 's-workbook-261204-theme-37-q11':[48,2,1,
   '中金利が上昇し、出し量が増大することが期待できる。正か誤か。','×\n量が増大すること',
   '日銀が基準割引率および基準貸付利率を引き上げると、市中金利が上昇し、貸出量が増えると期待できる。正か誤か。',
   '×\n一般に、市中金利が上がると企業や家計の利払い負担が重くなり、他の条件が同じなら借入需要は減る。「貸出量が増える」が逆。なお、1994年に金利自由化が完了したため、旧公定歩合と各市中金利が機械的に連動するわけではない。'],
 's-workbook-261204-theme-50-q5':[64,1,1,
   '1960年代に、ベルリンの壁が構築されたことを発端として、東西ベルりンにおいて米ソ両軍による直接的な軍事街突が発生した。正か誤か。','×\n冷戦期に米ソの直接的な軍事衝突はなかった。',
   '1961年にベルリンの壁が築かれた後、米ソ両軍がベルリンで直接戦闘を行った。正か誤か。',
   '×\n米ソ両軍はベルリンで対峙したが、直接戦闘には至らず双方が引いた。軍同士が向き合う「対峙」と、実際に戦う「交戦」は異なる。'],
 's-workbook-261204-theme-51-q3':[65,2,0,
   '1989年にポーランドで、自主管理労組「連帯」が自由選挙で勝利したことで、非共産勢力主導の政権が成立し、東欧の民主化が進んだ。正か誤か。','○\n1989年にポーランドで共産党政権が崩壊し，それを機に東欧の民主化が拡大していった。',
   '1989年のポーランドで、自主管理労組「連帯」が自由に争えた議席で圧勝し、非共産勢力が主導する政権が成立した。正か誤か。',
   '○\n円卓会議の合意では、上院全議席と下院議席の35％が自由に争える枠だった。「連帯」側は上院100議席中99、下院の自由競争枠161議席すべてを得た。この支持を足場に非共産勢力が政権を主導したが、下院全体で自由選挙を行ったわけではない。'],
 's-workbook-261204-theme-27-q8':[34,4,1,
   '1994年の選挙制度改革により、小選挙区制が導入されたため、自由民主党内の派閥の影響力が失われ、90年代に派閥はすべて解散した。正か誤か。','×\n派閥はまだ存在している。ただし、派閥の政治資金問題を背景に，2024年に入って自由民主党内で派閥解消の動きが起こった。',
   '1994年に衆議院の選挙制度に小選挙区制が導入され、1990年代のうちに自民党の派閥はすべて解散した。正か誤か。',
   '×\n選挙制度の変更と党内の派閥の解散は別。2024年にも自民党は派閥の政治資金問題を受けて党内集団のあり方を見直した。この事実だけでも「1990年代にすべて解散した」とは言えない。'],
};
// Only these current booklet supplements were independently matched to the
// exact existing page, answer, original explanation and numbered choices.
export const bookletCorrections={
 's-center-seikei-2019-main-q14':['2019-main',10,2,4,'預金創造は本源的預金を準備率で割った額が上限となり、元本源的預金を含めて計算する。',
   '③の8,000万円。各銀行が預金の20％を準備に回して残りを貸し、貸出額が全額次の銀行に預けられるという設定。新たに増える預金は1,600万円＋1,280万円＋…＝1,600万円÷（1−0.8）＝8,000万円。最初の2,000万円まで含めた預金残高の合計1億円とは区別する。'],
 's-center-seikei-2019-main-q18':['2019-main',13,0,6,'PKO参加は1992年、パリ協定は2015年、G20首脳会議初開催は2008年の順。',
   '①のア→イ→ウ。冷戦後の1992年に自衛隊が初の国連PKO参加でカンボジアへ派遣され、2008年の世界金融危機を受けてG20首脳会議が初開催された。パリ協定がCOP21で採択されたのは2015年。採択と2016年の発効は別。'],
 's-center-seikei-2019-main-q34':['2019-main',26,2,4,'ラムサール条約は湿地の保全・賢明な利用を扱い、渡り鳥保護を目的とする条約ではない。',
   '誤りは③。水鳥などの生息地となる湿地の保全・賢明な利用を扱うのはラムサール条約。バーゼル条約は有害廃棄物の国境を越える移動と処分を規制する。守る対象が湿地なのか、廃棄物の移動・処分を管理するのかで見分ける。'],
 's-center-seikei-2010-main-q25':['2010-main',19,0,6,'企業が家計へ賃金を払い、政府が家計へ社会保障・補助金を出し、政府が企業から財・サービスを購入する関係を図に当てはめる。',
   '①（A＝ア、B＝イ、C＝ウ）。企業からXに向かうAは賃金・地代など、生産要素の対価なのでXは家計。残るYは政府。Bは政府から家計へ向かう社会保障給付などで、Cは政府から企業に向かう補助金や調達代金。「誰が誰に渡すか」で振り分ける。'],
 's-center-seikei-2020-main-q23':['2020-main',21,1,4,'表の構成比を年次・国別に比較し、米国の資金調達で株式等の比率が高まった変化を確認。',
   '②。企業が銀行を仲介して借りる資金調達は間接金融。表では米国の銀行等借入が1999年末の12.1％から2017年3月末の6.2％に下がった。株式・出資金は資金の出し手が企業に直接出資する形であり、米国ではこちらの比率も66.6％から56.5％に下がった。'],
 's-center-seikei-2010-main-q13':['2010-main',11,2,4,'日本の国連復帰（1956年）当時に合う記述を選ぶ。NPTは1968年採択、UNDPは開発支援機関、変動相場制の追認は1976年のキングストン体制である。',
   '③。核兵器廃絶を科学者らが訴えたのはパグウォッシュ会議。1957年に初会合を開いた。設問の下線は戦後の国際政治の舞台を指し、日本の国連加盟と同じ1956年の出来事に限っていない。UNDPは開発支援の組織で、ブレトンウッズ体制では固定相場が基本だった。'],
};
export function applyVerifiedBookletExplanations(sections){
 return sections.map(section=>({...section,questions:section.questions.map(q=>{
  const edit=bookletCorrections[q.id];if(!edit)return q;
  const [book,page,answer,choiceCount,before,summary]=edit;
  if(q.booklet?.id!==book||q.booklet?.page!==page||q.answer!==answer||q.answerNote?.summary!==before||
     q.choices?.join('')!=='①②③④⑤⑥⑦⑧⑨')return q;
  return {...q,choices:q.choices.slice(0,choiceCount),answerNote:{...q.answerNote,summary}};
 })}));
}

// No valid unique answer under today's eligibility rules. The exact old
// questions and all history stay accessible, but not eligible for new practice.
export const verifiedObsoleteBooklets={
 's-center-seikei-2012-main-q37':['2012-main',28,1],
 's-center-seikei-2020-follow-q15':['2020-follow',10,0],
};
export function isVerifiedObsoleteBooklet(q){
 const edit=verifiedObsoleteBooklets[q.id];
 return !!(edit&&q.booklet?.id===edit[0]&&q.booklet.page===edit[1]&&q.answer===edit[2]);
}

// Matched visually to the corresponding workbook-dec04 prompt and answer images.
// Amend only our previously inaccurate transcription, never the source assets.
export function applyVerifiedWorkbookTranscription(sections){
  return sections.map(section=>({...section,questions:section.questions.map(q=>{
    const w=q.workbook;
    const lastEdit=lastWorkbookCorrections[q.id];
    if(lastEdit){
      const [page,index,answer,before,oldAnswerText,prompt,answerText]=lastEdit;
      if(w?.page===page&&w.index===index&&q.answer===answer&&q.prompt===before&&w.answerText===oldAnswerText)return {...q,prompt,workbook:{...w,answerText}};
    }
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
