// Question-specific notes. IDs and marking remain in questions.json.
const focused = {
  "s1-q7": "full of vitality は「活力に満ちた」、energetic はその状態を表す形容詞。「活力があるなら元気か」と聞いているので Yes。vitality は名詞、vital は形容詞で「不可欠な」という意味でもよく使う。",
  "s1-3eadc24ec0": "vivid memory は細部までありありと思い出せる記憶。erase は単に思い出せなくなるのではなく「消し去る」。easily erase できるとする主張が強すぎるので、教材は No。鮮明な記憶が絶対に薄れないという意味ではない。",
  "s1-bc8c88b24a": "revive は「意識を取り戻させる・回復させる」。a dead person は「意識を失った人」ではなく「亡くなった人」なので No。revive an unconscious person なら、意識の回復を表す用法になる。",
  "s1-5002c5c353": "crucial moment は「試合の行方を左右する場面」。それを見逃したらがっかりする、という普通の場面を述べているので Yes。disappoint の主語は人ではなく、見逃すという出来事。",
  "s1-q13": "外見についての significant change は、わずかな変化ではなく「目立つほど大きな変化」。気づくのが自然という読みで Yes。would be noticed は「気づかれるだろう」で、必ず誰もが気づくとは言っていない。",
  "s1-q14": "something that matters の that 以下は something を説明し、matter は自動詞で「重要である」。それを unimportant と言い切ると矛盾するので No。",
  "s1-q15": "trivial details は要点に影響しない細部。修正すべきなのは every と must の強さで、「細部に触れてはいけない」という意味ではない。in order to be understood は「話を分かってもらうために」。",
  "s1-q16": "trifle は「取るに足りないこと」。argue over A は「Aをめぐって言い争う」なので、取るに足りないことを争っても得るものがない、という文脈で Yes。",
  "s1-q17": "come across は「探してではなく、偶然に出会う」。同じ場所・条件で common が「よく見かける」ことを指すなら、出会うことを very rare とは言いにくいので No。",
  "s1-q18": "ordinary は単に「普通の」。それだけで人目を引くわけではなく、everybody と全員に広げる根拠もないので No。will be noticed は受け身で「気づかれる」。",
  "s1-q19": "extraordinary は「普通の範囲を超えた」。この文は some people でなく everyone と言っているので No。have a talent for art なら「美術の才能がある」と言える。",
  "s1-09e537a72d": "put emphasis on A は「Aを重視する」。重点を置かれているなら「その場で重要なものとして扱われている」と読めるので Yes。誰にとっても客観的に重要、とまでは言っていない。",
  "s1-q21": "vital issues は「とても重要な問題」。neglect は存在を知らないのではなく、必要な注意を払わずに放っておくこと。should neglect という勧めは文意に合わないので No。",
  "s8-q12": "permanent は「一時的でない」、everlasting は「いつまでも続く」。存続する点では近いが、後者のほうが「終わりがない」を強く表す。",
  "s8-q13": "eternal は「終わりがない」。人の寿命に限りがあることを言うなら Humans do not live forever.",
  "s8-q14": "rare は「めったに見られない」。北海道では冬に雪が珍しくないので、本文の rare は一般的な事情と合わない。",
  "s8-q15": "once in a while は「たまに」、frequently は「頻繁に」。同じ頻度ではない。once は回数だが、句全体で覚える。",
  "s8-648df0849e": "on rare occasions は「ごくまれに」。入浴を日常的な習慣と想定した設問で、頻度は人による。",
  "s8-q17": "now and then は「ときどき」。呼吸は通常、時々意識的に決めて行うものではない。decide to は意志を表す。",
  "s8-accc101482": "constant interruption は「絶え間なく途中で邪魔が入ること」。集中が深まるというより、集中が途切れる。deepen は「深める」。",
  "s8-48cb179a2b": "perpetual complaint は「いつまでも続く不平」。何度も聞かされると人がうんざりするという文脈で、tire は「疲れさせる」。",
  "s8-q20": "emergency はすぐ対処を要する「緊急事態」。immediately は「すぐに」、eventually は「最終的に」。",
  "s8-q21": "promptly は「遅れずに」。手紙に対しては reply to a letter。prompt は形容詞なら「迅速な」。",
  "s8-679a78e744": "abrupt は「唐突な」。この教材は unexpected との結びつきを問うが、abrupt は変化の起こり方であり、急な変化を予期すること自体は可能。",
  "s8-q23": "decade は「10年間」。five decades なら「50年間」で、five years とは違う。",
  "s8-q24": "annual は「年1回の・毎年の」。an annual meeting と a yearly meeting はこの文では同じ頻度。",
  "s8-q25": "epoch は歴史などで大きな変化を区切りとする「時代」。単なる period より、区切りの意識が強い。",
  "s8-q26": "anniversary は出来事を記念する年ごとの日。結婚式当日を指す wedding day と、後年の wedding anniversary は厳密には別。",
  "s8-cdf5881480": "originate from は「〜を起源とする」。is said to have originated の完了不定詞は、起源が現在の言及より前であることを表す。",
  "s8-q28": "former は「以前はそうだった」。a former spouse は今は配偶者ではない相手で、a future spouse とは逆。",
  "s8-3e7f63ef6c": "A is preceded by B は「BがAより先に起こる」。典型例では地震が先、津波が後。主語と by 以下の順序を逆に読まない。",
  "s8-q30": "simultaneously は「同時に」。二つ以上の出来事の間に時間の隔たりがない、という関係を表す。",
  "s8-f1626020b8": "by coincidence は「偶然に」。意図的に計画したことなら on purpose や by design。",
  "s8-q32": "prolong は「期間を延ばす」。end abruptly は「急に終える」で、延長とは反対方向。",
  "s8-09c2d86051": "punctual は「約束の時刻を守る」。on time は「時間どおり」、in time は「間に合って」。",
  "s8-f1130438b0": "current は「今の」、out of date は「時代遅れの」。同じ時点の流行についてなら、両者は食い違う。",
  "s8-077d83234b": "ancient cities は「古代の都市」。遺跡などで観光地になる例はあるが、usually は語義から言えることではなく、この文の一般化。",
  "s8-q36": "ancestors は「祖先」。未来の環境を守る相手としては descendants「子孫」や future generations が合う。",
  "s8-q37": "primitive humans は「原始時代の人々」。電子レンジは近代の機器で、両者の時代が合わない。",
  "s15-q11": "linguistic は「言語の・言語に関する」。linguistics は名詞で「言語学」。",
  "s15-q12": "bilingual の bi- は「二つ」。二言語なら bilingual、三言語なら trilingual。",
  "s15-7f43af520b": "literature は「文学」で、小説・戯曲・詩などを含む。novel はその一分野にすぎない。",
  "s15-5c1bc63d40": "literate は「読み書きができる」。literature が好きかどうかを意味する語ではない。",
  "s15-q15": "literacy は「読み書き能力」。digital literacy では、デジタル技術を扱う能力という応用的な意味になる。",
  "s15-q16": "illiterate は「読み書きができない」。文学作品を嫌う、という好みや態度の話ではない。",
  "s15-q17": "dialogue は「対話」で、独りで話す monologue と対比される。普通は二人以上で、二人に限定されるわけではない。",
  "s15-q18": "logic は「筋道立った推論」またはその規則。結論だけではなく、前提から結論に至るつながりに注目する。",
  "s15-q19": "biology の bio- は「生命」。bicycle の bi-「二つ」とは別で、biology は生物学。",
  "s15-q20": "psychology は「心理学」。心や、その働きと関係する行動を研究する。",
  "s15-q21": "proverb は広く伝わる短い教訓や知恵の言葉。短くても、その場限りの発言を proverb とは呼ばない。",
  "s15-q22": "criticism は批判・論評、praise は賞賛。criticism が常に悪口というわけではないが、praise と同義ではない。",
  "s15-q23": "critical はこの文では「極めて重大な」。insignificant「取るに足りない」と対照的。critical of A は別の用法で「Aに批判的な」。",
  "s15-q24": "crisis は「重大な危機」。welcome はここでは「進んで受け入れる」であり、一般的な危機への反応とは逆。",
  "s15-q25": "lose と win が同時に成り立つように見えて一見矛盾するため paradox の例。例えば試合に負けても経験を得た、という読みができる。",
  "s15-q26": "accent は発音上の特徴で、出身地域の手掛かりになる。ただし一つの国に複数のアクセントがあり、国籍を断定はできない。",
  "s15-q27": "grammar は単語の形や並べ方を含む言語の仕組み。単語の意味やつづりだけを指す語ではない。",
  "s15-q28": "grammatically correct は「文法的に正しい」。formal report では、話し言葉で通じる省略や崩れた形は避けるのが普通。",
  "s16-7dae47fc9e": "conceal は「隠す」、investigate は「調べて明らかにしようとする」。ここでは目的の向きが逆。",
  "s16-q7": "survey は「調査」、questionnaire はその手段となる「質問票」。重なることはあるが、調査と質問用紙は厳密には別。",
  "s16-q8": "experimental は「実験の・試験的な」。新しい方法を試す文脈に合い、古い考えに満ちているという意味はない。",
  "s16-q9": "analyze は「要素に分け、関係を詳しく調べる」。ただ眺めるのでなく、仕組みや傾向を明らかにすること。",
  "s16-ea0d91eb06": "laboratory は実験や検査を行う設備・場所。略して lab ともいう。",
  "s16-q11": "conclusion は「結末・結論」。物語の冒頭なら opening、論文などの導入なら introduction。",
  "s16-q12": "demonstrate は実際に見せて仕組みや手順を説明する。例えば demonstrate how to use the device なら「装置の使い方を実演する」。",
  "s16-886d29104b": "illustration は説明を助ける「図・例」。illustrate a point なら「例で論点を明らかにする」。",
  "s16-68c5a87062": "expertise は専門的な知識・技能。expertise in a field の in が専門分野を示す。",
  "s16-q15": "scholarship は「奨学金」、または学問上の研究・学識。末尾の -ship は船の ship ではない。",
  "s21-q6": "virtue は「美徳・長所」。悪い性質なら vice や fault。",
  "s21-da76c044bf": "evil influence は「悪い影響」。influence 自体は中立で、evil が影響の性質を限定している。",
  "s21-c57e1b597b": "accuse 人 of A は「人がAをしたとして責める・告発する」。犯罪を犯せば必ず告発されるという保証まではない。",
  "s21-63eaae2373": "punish 人 for A は「Aを理由に人を罰する」。doing good「善いことをする」は通常、その理由にならない。",
  "s21-q10": "murder は「殺人」、stealing は「窃盗」。どちらも犯罪だが同じ行為ではない。",
  "s21-bf52a2bfec": "commit a murder の主語は犯行をした人。victim は被害を受けた側であり、この文中の立場とは異なる。",
  "s21-5d94ee8b34": "be offended は「気分を害する・侮辱されたと感じる」。glad「うれしい」とは逆の反応。",
  "s21-q13": "offense は法律の文脈では「違反・犯罪」。take offense では「気を悪くする」で別の意味。",
  "s21-q14": "motive は行動を起こさせた「動機」。reasoning が推論の筋道を指す場合は、motive と同じではない。",
  "s21-q15": "accuse は非難・告発する、praise はほめる。accuse A of B と praise A for B で前置詞も区別できる。",
  "s21-q16": "blame A for B は「Bの責任がAにあると考えて非難する」。実際に責任が立証されたかは別。",
  "s21-1d5bf85452": "condemn は「強く非難する・刑を宣告する」。無罪を示すなら prove innocent、裁判で無罪とするなら acquit。",
  "s21-q18": "court は審理を行う「裁判所」。拘禁する施設は prison や jail。法廷に被告人が来ることとは別。",
  "s21-6d4a8eb71f": "arrest は法的に身柄を拘束すること。一般には法的権限が必要で、制度によって例外があっても anyone と言い切れない。",
  "s21-q20": "裁判の文脈で judge は審理を進める「裁判官」。judge は動詞なら「判断する」。",
  "s21-ea1373c365": "be proven guilty は「有罪だと立証される」。それ自体が釈放を意味せず、処分は別途決まる。",
  "s21-4e4eec6b9d": "a sense of guilt は「罪悪感」。feel guilty about what you did のように、自分のしたことを悪かったと感じる。",
  "s21-q23": "innocent は「無罪の・罪のない」。無罪が理由で刑務所に送られる、という関係にはならない。",
  "s21-00e7b39e8c": "deter は思いとどまらせること、prevent は実際に起きないようにすること。deter の狙いは防止だが、必ず成功するわけではない。",
  "s21-q25": "legal は「法律で認められた」。その行為が legal なら、その行為自体は法に違反していない。",
  "s22-q15": "unity は「結束・一致」、disagreement は「意見の不一致」。不一致を乗り越えて結束することはあっても、語義上の結果ではない。",
  "s22-q18": "a labor union は労働者が集まった「労働組合」。union は「結びつき・連合」が基本。",
  "s22-q19": "solitary は「一人の・一人で過ごす」。lonely とは違い、本人が寂しいかどうかまでは言わない。",
  "s22-96471a0d0a": "console は悲しんでいる人を「慰める」。うれしい知らせへの反応なら congratulate などが合う。",
  "s22-q21": "quantity は量・個数、quality は質。how good は quality のほうを問う。",
  "s22-1c38cf2cb5": "volume は本の文脈では「巻」。first volume は第1巻で、複数巻からなる物語なら全体の一部。",
  "s22-q23": "affluent は「裕福な」。afford luxury は「贅沢に費用を払う余裕がある」で、can は実際に買うという意味ではない。",
  "s22-q24": "insufficient は「必要量に足りない」。買い足すのは一つの対応で、語義上、購入だけが唯一の手段というわけではない。",
  "s22-q25": "maximize は「最大にする」。decrease は「減らす」で方向が逆。対になる動詞は minimize。",
  "s22-q26": "diminish は「減る・減らす・弱める」。重要性を高めるなら increase its importance。",
  "s22-q27": "add は「足す」、take away は「取り除く・引く」。add A to B はBにAを足す。",
  "s22-93509bd928": "subtract A from B は B−A。subtract 4 from 8 は 8−4＝4 であり、語順どおりに 4−8 としない。",
  "s28-q16": "cultivate は土地を「耕す」だけでなく、能力や関心を時間をかけて「育てる」。mind はこの比喩的な目的語。",
  "s28-q17": "この文で have culture は教養があるという意味。limited knowledge「限られた知識」はその言い換えにならない。",
  "s28-q18": "barren land は作物が育ちにくい「不毛な土地」。収穫が目的なら、農家に好まれるのは fertile land。",
  "s28-q19": "fertile land は作物の育つ「肥沃な土地」。収穫を期待できる条件だが、天候などに関係なく必ず豊作という意味ではない。",
  "s28-q20": "irrigation は農地に水を供給する「灌漑」。dries up は水分を失わせるので水の動きが逆。",
  "s28-a3af7e2b6b": "wheat を挽けば wheat flour「小麦粉」になる。ただし flour は米などから作る粉も指し、常に小麦だけとは限らない。",
  "s28-q22": "mass が「人の大集団」の意味なら一人では作れない。質量や塊など、別の語義まで否定するわけではない。",
  "s28-3e21dac67d": "broadcast は「広く放送・発信する」、keep secret は「秘密にしておく」。知らせる相手の範囲が対照的。",
  "s28-4de71a2518": "article は「記事」以外に、一つの物品という語義がある。an article of clothing は衣類一点で、セーターも含む。",
  "s28-f39b9a2cd2": "headline は記事の「見出し」で、普通は目を引くために目立たせる。least obvious は「最も目立たない」。",
  "s28-q26": "ad は advertisement の短縮形。複数形も同様に advertisements → ads。",
  "s28-9db0d8b1df": "billboard は屋外の大型看板。advertise は「宣伝する」で、be used to advertise の to は用途を表す不定詞。",
  "s28-q28": "edit は「手を入れて編集する」。leave A untouched は「Aに手を加えない」ので、行為が逆。",
  "s28-35673932ed": "manufacturer は製造する業者、manufactured product は製造された物。-er が作る側を示す。",
  "s28-f162c8891b": "product は出来上がった「製品・産物」。作る過程のほうは production や manufacturing。",
  "s28-q31": "consumption は「消費」、production は「生産」。consume と produce で行為の向きを区別する。",
  "s28-q32": "unemployed は雇用されていないこと。have a job「職に就いている」とはこの文では反対。",
  "s28-q33": "wages は労働の対価としての「賃金」。labor はお金ではなく、その対価を得るための労働。",
  "s28-q34": "trade はここでは「技能を要する職業」。carpentry「大工仕事」はその例で、trade の「貿易」の意味ではない。",
  "s28-c345f2cbda": "commercial success は商業面での成功で、利益はその典型的な目安。ただし売上が多いことと profit が出ることは別。",
  "s33-q16": "likely は「可能性が高い」。雲がないことは通常、すぐ雨が降りそうだと判断する根拠にならないが、雨の可能性がゼロという意味ではない。",
  "s33-b09a8a0482": "be about to do は「まさにこれから〜する」。already finished はもう済んだことなので、行為の前後が逆。",
  "s33-e9ffd6e530": "lazy は努力を避けがちなこと、enthusiasm は熱意。両立しないとまでは言えないが、設問は典型的な態度を対比している。",
  "s33-q19": "tempt A to do は「Aに〜したいと思わせる」。広告文脈では購買意欲をそそる意味で、必ず買わせるという意味ではない。",
  "s33-a9783dba55": "match はここでは「似合う・調和する」。設問はフォーマルな服とカジュアルな靴の対比を想定するが、色合わせに絶対の正誤はない。",
  "s34-b15c829a8a": "lose weight は「体重が減る」。過食と運動不足から通常想定されるのは gain weight「体重が増える」。",
  "s34-q17": "nutritious は「栄養価が高い」。junk food は栄養面で好ましくない食品を指し、カロリーが高いこととは別。",
  "s34-a635e14298": "foster mother は里親として子を育てる人。出産した母親を指すなら birth mother。",
  "s34-q19": "feast は「ごちそう・祝宴」。日常の食事を表す meal とは、規模や特別さが違う。",
  "s34-cf4b889983": "lose your appetite は「食欲を失う」。好物なら普通は食欲をそそられる、という文脈で、それは必然ではない。",
  "s34-b26487ff3b": "greedy は「必要以上に欲しがる」。金や権力はその対象になりうるが、food など他の対象にも使える。",
  "s34-406e76f633": "digest は体が食物を分解して吸収できる形にすること。一般的なプラスチックは人の胃で消化できない。",
  "s34-q23": "beverage は「飲み物」。coffee はその一例で、アルコール飲料だけを指す語ではない。",
  "s34-9332df3654": "chore は「日常的な雑用」。規則的にすることだけが定義ではなく、片づけなど必要だが面倒な作業という含みがある。",
  "s34-f3e6743657": "grocery は主に食料品、複数形 groceries は日常の食料品など。コンピューターはこの分類に入らない。",
  "s45-q16": "ape は「類人猿」。チンパンジーはその一種で、この分類では monkey とは区別される。",
  "s45-q17": "primate は「霊長類」。ヒトもチンパンジーなどと同様、霊長類に分類される。",
  "s45-q18": "mammal は「哺乳類」。イルカは水中にすむが、授乳し肺で呼吸する哺乳類で、魚類ではない。",
  "s45-q19": "archaeology は遺物・遺跡から過去の人間社会を研究する「考古学」。人類全般の広い研究なら anthropology「人類学」。",
  "s45-q20": "Ancient Greek は「古代ギリシャ語」。medieval は「中世の」で、古代と中世を取り違えている。",
  "s45-q21": "feudal system は身分・土地保有・主従関係に基づく仕組み。equal rights「平等な権利」を特徴とはしない。",
  "s45-q22": "prominent は「著名な・重要な」。レオナルド・ダ・ヴィンチはルネサンスを代表する一人。",
  "s45-q23": "metropolis は「大都市」。New York はその一例で、首都であることは条件ではない。",
  "s45-q24": "skyscraper は「超高層の建物」。sky と scrape から、空に届くほど高い建物をイメージすると覚えやすい。",
  "s45-q25": "hostage は「人質」、拘束する側は hostage-taker。person in power は権力を持つ側で、人質の定義ではない。",
  "s1-q1": "どちらも「重要な」だが、vital は「なくては成り立たない」ほど強い。Water is vital to life. の vital は「生命に不可欠な」。会議の日程が大事、くらいなら important が自然。",
  "s1-q2": "どちらも原因のあとに起きた「結果」。consequence はある行動が招いた影響に目を向ける語で、result は計算・試験の結果にも広く使う。exam results は自然だが、exam consequences は普通「試験の結果発表」の意味では使わない。",
  "s1-q3": "ordinary は「普段と変わらない」、special は「普段と違って特別」。an ordinary day と a special occasion を対比すると分かる。special は必ずしも「優れている」ではない。",
  "s1-q4": "emphasize a point は「その点を強調して注意を向ける」、ignore a point は「その点に注意を払わない」。注意の向け方では対照的だが、強調しないだけで無視したとは限らない。",
  "s1-q5": "primary reason は「主な理由」、secondary reason は「二次的な理由」。ここで対立するのは重要度の順位で、secondary が「重要でない」という意味ではない。",
  "s1-q6": "登録解は No だけど、英文どおりなら Yes が成り立つ。lack は「持っていない」であって「なくても済む」ではない。生命に不可欠な水が不足することはある。次の do without との違いがポイント。",
  "s1-q10": "do without A は「Aなしで済ませる」。essential なものは、なしでは目的を達成できないので No。lack A は単に「Aを欠いている」で、実際に困っている状態にも使える。",
  "s1-q11": "dispense with A は「Aを省いて済ませる」、indispensable は「省けないほど必要」。二つが正面から食い違うので No。どうでもいい手続きなら dispense with a formality のように言える。",
  "s1-q22": "ignorant of A は「Aを知らない」。同じ A に詳しい専門家だという主張と食い違うので No。専門分野を続けるときは expert in A や expert on A が自然。",
  "s1-6ef5da3ab8": "It は形式主語で、実際に重要なのは that we act immediately 全体。vital はその行動の必要性を述べる形容詞。vitality は名詞、vivid は描写などが鮮明という形容詞。",
  "s1-q27": "vivid imagination は情景をありありと思い描く想像力。what he saw は「彼が見たもの」で painted の目的語。essential は重要度を述べ、prevent はそもそも動詞。",
  "s1-q28": "The plants revived は revive の自動詞用法で「植物が元気を取り戻した」。放置されたと言うなら were neglected と be が必要で、neglected 単独を受け身には読めない。",
  "s1-q30": "of great significance は very significant と同じく「非常に重要な」。of＋抽象名詞は be of use や be of great value にも応用できる。significance そのものは名詞。",
  "s1-211c7fae25": "It doesn't matter whether A は「Aかどうかは大事ではない」。ここで matter は自動詞。ignore the result のような他動詞 ignore は、人が結果を無視するという別の意味。",
  "s2-q3": "vague は指示や内容が具体的・明確でないこと。a vague instruction と a clear instruction のように、伝わる内容の明確さが対立する。",
  "s3-q7": "center は位置的な中央にも使う。core は中心部のうち、外側を除いた中核や本質に注目する。the center of a circle と the core of an argument を比べると分かる。",
  "s7-q10": "homework は家で取り組む学校の課題。assignment は課された一つの仕事で、授業の課題にも記者の取材任務にも使える。学校の文脈では意味が重なる。",
  "s14-q1": "relative は基準との関係で決まるもの、absolute は相対的な基準に依存しないもの。relative poverty と absolute poverty はどちらも貧困を扱うが、判定基準が異なる。",
  "s14-q18": "friction は「摩擦」または人間関係の「不和」。架空の人物の物語は fiction。つづりが似ていても別語。",
  "s16-q19": "geology は地球をつくる岩石・地層などを研究する地質学。geography「地理学」と違い、岩石や地球の成り立ちに焦点がある。",
  "s22-q30": "uniform in size and color は「大きさも色も一様な」。are の補語は形容詞 uniform。unity は「統一・結束」、universe は「宇宙」という名詞で、製品の特徴をこの形では述べられない。",
  "s24-8c35c6842d": "refuse to の to は不定詞なので、後ろには動詞の原形 inherit。inherit money from A は「Aから財産を相続する」。inevitable と individual はこの位置で動詞にならない。",
  "s27-q1": "政治的な文脈では conservative は既存の制度を守る立場、radical は根本からの変化を求める立場。radical が常に過激な手段を意味するわけではない。",
  "s29-4da602a828": "have a fever は発熱を表す決まった組み合わせ。dizzy は形容詞で feel dizzy、symptom は症状一般で、何の症状かを言わないと欠席理由として弱い。",
  "s29-q40": "be infected with a virus が「ウイルスに感染している」。treat A with B の B は治療に使う手段。cure A of B の B は取り除く病気。",
  "s30-q4": "divine は「神の」、human は「人間の」。宗教的な文脈で神に属する領域と人間に属する領域が対照をなす。divine の口語の「すばらしい」という意味は別。",
  "s33-q14": "fit は健康な中でも体が鍛えられ、動ける状態に重点。healthy は病気でないことや健康的な生活なども表せる。keep fit と a healthy diet が典型。",
  "s34-q2": "nutrition は栄養のとり方・体での働きや栄養状態に使う。nourishment は、体を養うために与えられる食物や栄養に重点がある。栄養の意味で重なるが、nutrition science の nutrition は学問の用語。",
  "s41-q40": "a humble background は「裕福・特権的ではない生い立ち」。a humble person なら「謙虚な人」で、経済状態を指さない。ここでは background が humble の意味を決める。",
  "s47-q24": "discern は、見分けにくい違いや細部を識別すること。to recognize が最も近い。discern a pattern は「見えにくい規則性を見て取る」。",
  "s50-q12": "manifest はここでは動詞で、性質・症状などを目にはっきり現すこと。show clearly が近い。manifest itself as A なら「Aという形で現れる」。",
  "s50-q13": "proliferate は数が勢いよく増えること。cells proliferate のように増えるものが主語になる。increase rapidly が近い。",
  "s-class-261202-english-1-q4": "outlet は気持ちを表に出す「手段」、outburst は一度に噴き出す「出来事」。詩は感情を表現する経路なので outlet for emotion。怒りだけに限らない。",
  "s-class-261202-english-1-q5": "選択肢の中では lapse が「一時の不注意によるミス」。ただし a spelling lapse on your name はこなれた言い方ではない。普段なら I’m sorry I misspelled your name. が自然。",
  "s-class-261202-english-3-q1": "during＋名詞句と while＋主語＋動詞を区別。stay は「滞在」の名詞として使えるので during your stay。動詞の stay を使うなら while you stay with us。",
  "s-class-261202-english-3-q3": "[What is most dramatic] が長い主語、その直後の is が文全体の動詞。what は節内で is の主語も兼ねるので、接続詞 that では代用できない。",
  "s-class-261202-english-3-q5": "what は「何が」、when は「いつ」。expect の目的語はすでに it が埋めているので、二つ目の what には目的語として入る場所がない。後半の what ... and when も手掛かり。",
  "s-class-261202-english-3-q13": "find は find＋O＋doing なら「Oが〜しているのに気づく」。his name and achievements が O、coming up がその動き。find (that) ... と節で続けるなら、通常繰り返す事実なので come up。",
  "s-class-261202-english-3-q15": "出題は、同じ変更について現在の可能性と現在の必要性を述べる読み。was → is とそろえる。過去に何が必要だったかを対比する文脈が別にあれば、異なる時制自体が常に誤りというわけではない。",
  "s-class-261202-english-4-q5": "tell me の中身は間接疑問なので、語順は how this word is spelt。つづる「方法」を尋ねる how が必要。what を使うなら What is the spelling of this word? のように「何」を尋ねる形にする。",
  "s-class-261202-english-7-q5": "Mary has a picture of X の X を問う。of を一緒に前へ出して of whom Mary has a picture。I don’t know の後なので、主語 Mary と動詞 has は倒置しない。口語なら who Mary has a picture of も可能。",
  "s-class-261202-english-7-q6": "there is no opportunity の there は「そこ」ではなく存在を示す。remember の後に出来事を動名詞で置くため、is を being にした there being no opportunity を使う。",
  "s-class-261202-english-7-q8": "This sweater is difficult to wash. では wash の目的語は表面に出ず、主語 This sweater がその役割を担う。It is difficult to wash this sweater. と言い換えられる。",
  "s-class-261202-english-8-q1": "このセットでは「入らない」ものを選ぶ。win a game は「試合に勝つ」、beat an opponent は「相手を負かす」。a game of chess は試合であって対戦相手ではない。",
  "s-class-261202-english-8-q5": "このセットでは「入らない」ものを選ぶ。by all means は一まとまりの副詞句なので、sign all means your name とはできない。Please sign your name. だけで依頼として成立する。",
  "s-class-261202-english-8-q6": "dress up は「着飾る」で、衣装は in costumes と続ける。put on costumes は着る動作、wear costumes／be in costumes は身につけている状態。この問題は入らない dressing up を選ぶ。",
  "s-class-261202-english-8-q7": "allege は疑いの内容を述べる語。allege that the suspect committed the crime は可能だが、allege a person of a crime とはしない。人＋of を使うなら accuse a person of a crime。",
  "s-class-261202-english-9-q1": "(b) の前には a curious voice、後ろには主語 suppressed breathing・動詞 is・補語 an item of value がそろっている。which を主語・目的語として入れる場所がない。「その発声法において」に当たる in which にする。",
  "s-class-261202-english-10-q1": "空欄直前の four out of a thousand が the rate の指す値。直後の suddenly becoming more allergic が増加の説明を要求するので、2008年に1000人中14人へ増えた一文が両側をつなぐ。",
  "s-class-261202-english-10-q2": "the other half の the other は「二つに分けた残り」。空欄で親の半数を先に取り上げ、ピーナッツを避ける群と食べる群の二条件を対にする。ここではまだ結果を述べていない。",
  "s-class-261202-english-10-q3": "17％は避けた群の実験後の値。空欄には食べた群の3％が続く。比較しているのは同じ実験内の二群で、冒頭の全米の経年変化とは別の数字。"
};

const verdict = /^(?:(?:Yes|No|Same|Opposite)\s*(?:は|が)?\s*[：:。]?\s*)?(?:(?:この英文の内容|この記述|この文|その記述|命題|英文|記述|文)(?:は|が)?)?(?:正しい|誤り|妥当|適切|不適切)[。．.]?\s*/u;
function usefulReason(raw = '') {
  const trimmed = raw.trim();
  const match = trimmed.match(verdict);
  // Strip a standalone verdict, not the beginning of a substantive sentence.
  if (!match || (match[0].length !== trimmed.length && !/[。．.]\s*$/u.test(match[0]))) return trimmed;
  return trimmed.slice(match[0].length).trim();
}

function pairPoint(q, note) {
  const raw = note?.reasons?.[q.answer] ?? '';
  const other = note?.reasons?.[1 - q.answer] ?? '';
  const generic = /^(?:(?:Same|Opposite)\s*(?:は|が)?\s*(?:正しい|適切|誤り)|(?:反対|同義|同じ)の(?:意味|概念)|(?:同じ意味|同義語|反対語)(?:ではない|を表す)?|二語は(?:同じ|反対)の意味)[。．.]?$/iu;
  const concrete = [raw, other].find(x => x.length >= 22 && !generic.test(x) && !/「Same」は/u.test(x));
  if (concrete) return concrete;
  // Use only the contextual glosses the bank actually provides. Near synonyms
  // are not necessarily interchangeable, and a teaching contrast needn't be a strict antonym.
  const words = note?.words?.trim();
  if (!words) return '';
  return (q.answer === 0 ? 'この語義では意味が近い。' : 'この語義では意味が対照的。') + ' ' + words;
}

export function englishExplanation(q, original) {
  const plain = q.explanation?.trim() ?? '';
  const match = plain.match(/\s*和訳\s*[：:]/u);
  const plainReason = match ? plain.slice(0, match.index).trim() : plain;
  const translation = match ? plain.slice(match.index + match[0].length).trim() : original?.translation;
  if (q.kind === 'boolean' || q.kind === 'pair') {
    const reasons = original?.reasons ?? [];
    const point = focused[q.id] || (q.kind === 'pair'
      ? pairPoint(q, original)
      : usefulReason(reasons[q.answer]) || usefulReason(reasons[1 - q.answer]));
    const words = q.kind === 'pair' && original?.words && point.includes(original.words.trim()) ? '' : original?.words;
    return { ...original, words, point, translation, reasons: [], focused: Boolean(focused[q.id]) };
  }
  if (original || plain || focused[q.id]) {
    const reasons = (original?.reasons ?? []).slice();
    if (q.id === 's1-q28') reasons[1] = 'neglect は目的語を取る動詞。植物が放置されたという受け身なら The plants were neglected とする。';
    const point = focused[q.id] || plainReason || '';
    return {
      ...original, translation, point, reasons,
      matching: q.kind === 'matching' || q.kind === 'body',
      focused: Boolean(focused[q.id]),
    };
  }
  return null;
}
