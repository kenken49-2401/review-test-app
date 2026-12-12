import { chapterPractice } from './chapter-practice.mjs?v=1';
// Section numbers match the existing 鉄壁 bank. The first three examples in each chapter are original.
const notes = [
  "emphasize は他動詞。結果を表す consequence はここでは複数形にし、原因を of で続ける。",
  "It was evident that ... の it は仮主語。明らかだった内容を that 節で示す。",
  "be based on の on に続けるのは根拠。subjective は客観的な objective の対義語。",
  "extract A from B で「BからAを取り出す」。抽出物が先、原料が後。",
  "be restricted to の to は前置詞。利用できる人や範囲を後ろに置く。",
  "dispose of は二語で「処分する」。助動詞の後なので動詞は原形。",
  "embark on は航海に出るという意味から、事業や調査に着手することも表す。",
  "postpone A until B はAをBの時点まで延期する。期間なら for を使う。",
  "make a profit on ... は取引などで利益を得ること。単数の profit に a を付ける。",
  "disclose A to B のAは明かす内容、Bは相手。did not の後は原形。",
  "be prevalent among ... はある集団の中で広く見られることを表す。",
  "account for は割合の前では「占める」。原因を説明する意味と区別する。",
  "pretend to be doing は今その動作をしているふりをすること。",
  "objection to の to は前置詞。後ろの動詞を動名詞にする。",
  "発言よりも前の失敗なので過去完了。imply は話す側が暗に示すこと。",
  "inquire about は問い合わせる内容を示す。人に尋ねるときの of と区別する。",
  "advantageous to の後には恩恵を受ける人や集団を置く。",
  "名簿から抜け落ちた対象が主語なので、omit を受動態にし from を続ける。",
  "influence が名詞なら have an influence on。強い影響は a strong influence。",
  "sensitive to は刺激などに敏感なこと。sensible は分別があること。",
  "defend A against B はBの攻撃などからAを守る。",
  "combine A with B はAをBと組み合わせる。主語が単数なので combines。",
  "be optimistic about はある事柄の先行きを楽観すること。",
  "say farewell to は人に別れを告げる表現。say の過去形は said。",
  "be jealous of は人やその成功をねたむこと。対象には of を使う。",
  "be worth doing は「～する価値がある」。意味が受け身でも doing を使う。",
  "統治される島が主語なので受動態。行為者の前には by を置く。",
  "compile A into B は資料Aを編集してBにまとめること。",
  "be immune to は病気などへの免疫があること。主語の few people は複数扱い。",
  "be accustomed to の to は前置詞。動詞は getting の形にする。",
  "be inherent in は性質や危険が何かに元から備わること。",
  "fix one's eyes on は視線を一点に向けること。eyes は複数形。",
  "on the brink of は重大な出来事の直前。brink に the を付ける。",
  "take refuge from は避ける危険、in は避難する場所を示す。",
  "appropriate for は用途や場面にふさわしいことを表す。",
  "distract A from B は人Aの注意を対象Bからそらす。",
  "turn out to be は「結局～だと分かる」。news は単数扱い。",
  "go out of one's way to do は手間を惜しまずに行うこと。所有格を主語に合わせる。",
  "keep up with で「遅れずについていく」。with の後ろに対象を置く。",
  "足首は ankle。英語では体の部位に所有格を付け、氷の上は on the ice。",
  "out of は動機を示す。sheer はここでは「純粋な、ただ～だけの」。",
  "at random は無作為にという副詞句。参加者は選ばれた側なので受動態。",
  "sign up for の後に申し込む講座や催しを置く。",
  "strike A as B はAにBという印象を与える。strike の過去形は struck。",
  "revolve around は他の天体の周りを回ること。自転は rotate。",
  "for instance は具体例を導入する。文頭ではコンマで区切る。",
  "contend with は困難に対処すること。had to の後は原形。",
  "adhere to は規則や方針を守ること。strictly は遵守の程度を示す。",
  "reach a consensus on は議題について合意すること。on の後に議題を置く。",
  "mandatory は義務的なこと。for の後は義務を負う人。主語は attendance。"
];
const rows = `Life on the island depends on a spring that looks quite ordinary but is vital to every family.|島の暮らしは、ごく普通に見えても全世帯に欠かせない泉に支えられている。|vital to は「～に不可欠な」。that 以下は spring を説明する。|彼女は失敗の結果を強調した。|She [emphasized the consequences of] failure.|医師たちは患者を蘇生させようとした。|The doctors/attempted/to revive/the patient
What makes the map unique is that it records the peculiar features of each village.|この地図が独特なのは、それぞれの村に特有の特徴を記録している点だ。|What makes ... が主語。peculiar はここでは「特有の」。|彼の説明が正確でないことは明らかだった。|It [was evident that] his account was inaccurate.|その地域には特に関心がある。|I/have/a particular interest/in the region
The bridge seemed stable, but a closer look revealed substantial damage to its internal structure.|橋は安定しているように見えたが、詳しく調べると内部構造にかなりの損傷が見つかった。|substantial は量や程度が「かなりの」。internal は内部の。|その結論は主観的な印象に基づいている。|The conclusion [is based on subjective] impressions.|彼らは川に橋を架けた。|They/constructed/a bridge/across the river
The smoke concealed the road, and it took hours for the wind to scatter it.|煙で道路が見えなくなり、風で煙が散るまで何時間もかかった。|最初の it は形式主語、末尾の it は煙を指す。|研究者たちはその植物から油を抽出した。|Researchers [extracted oil from] the plant.|彼女はすぐに状況を把握した。|She/quickly/grasped/the situation
Although the work was voluntary, many felt compelled to stay until the tension eased.|作業は自由参加だったが、緊張が和らぐまで残らざるを得ないと感じた人が多かった。|feel compelled to は「～せざるを得ないと感じる」。|閲覧は会員に限られている。|Access [is restricted to] members.|救助隊は苦境にある家族を助けた。|The team/came/to the aid/of families/in distress
The fence prevented the children from reaching the river but deprived them of a place to play.|柵のおかげで子供たちは川に近づけなくなったが、遊び場も奪われた。|prevent A from doing と deprive A of B の前置詞を区別する。|使用済み電池はどう処分すればよいですか。|How should we [dispose of] used batteries?|騒音のせいで眠れなかった。|The noise/prevented/me/from sleeping
What began as an attempt to save money grew into a scheme to redesign the entire town.|節約の試みとして始まったものが、町全体を設計し直す計画に発展した。|an attempt to do は「～する試み」。scheme はここでは計画。|彼らは新たな調査に乗り出した。|They [embarked on] a new investigation.|私たちは理想の場所を探しに出かけた。|We/set out/to seek/the ideal location
We seldom postpone a meeting unless the speakers tell us well in advance that they cannot attend.|講演者が出席できないとかなり前に知らせてこない限り、会合を延期することはめったにない。|seldom は頻度が低いことを示す。well は in advance を強める。|委員会は決定を月曜まで延期した。|The committee [postponed the decision until] Monday.|最初の変化は予想以上に急速だった。|The initial change/was/more rapid/than we expected
As the floodwaters receded, the family discovered how little of their wealth remained.|洪水の水が引くにつれ、一家は残った財産がいかに少ないかを知った。|recede は水が引くこと。how little 以下は間接疑問。|会社はその取引で利益を上げた。|The company [made a profit on] the deal.|彼は収入の半分を預金した。|He/deposited/half/of his income
The border between urban and rural areas is less clear on the ground than it appears on a map.|都市と農村の境界は、地図で見るほど現地では明確ではない。|less ... than の比較。on the ground は実際の現地で。|銀行は詳細を報道陣に明かさなかった。|The bank did not [disclose the details to] the press.|地球温暖化は国境を越えて人々に影響する。|Global warming/affects people/on both sides/of the border
Several small businesses emerged as the port flourished, only to disappear when trade declined.|港の繁栄に伴い小さな企業がいくつも現れたが、貿易が衰えると結局消えてしまった。|only to は予想に反する結末を導く。flourish は繁栄する。|その考えは当時の若者の間で広まっていた。|The idea [was prevalent among] young people then.|強い日光に当たると色があせ始める。|The colors/begin to fade/in bright/sunlight
The delay was not on account of the weather, as many people assumed.|多くの人が思い込んだように、その遅れが天候のせいだったわけではない。|on account of は理由。as 以下は人々が抱いた見方を示す。|留学生は全学生の3割を占める。|International students [account for] thirty percent of all students.|彼女は習ったことを仕事に応用した。|She/applied/what she had learned/to her work
I was astonished at how calmly she accepted the result she had feared most.|彼女が最も恐れていた結果をあまりに冷静に受け入れたことに驚いた。|at の後に how 節。the result の後に目的格の関係代名詞が省略されている。|彼は眠っているふりをした。|He [pretended to be] asleep.|この決定は誰にも害を及ぼさないだろう。|This decision/will do/no harm/to anyone
Contrary to what the report implies, the price is irrelevant to our decision.|報告書が示唆していることとは逆に、価格は私たちの決定とは無関係だ。|contrary to と irrelevant to はどちらも to をとる。|私は日程を変えることに異議はない。|I have [no objection to changing] the schedule.|二つの出来事は密接に関係している。|The two events/are/closely related/to each other
The irony is that his silence was more eloquent than any remark he could have made.|皮肉なことに、彼の沈黙は、彼が言えたであろうどんな言葉よりも雄弁だった。|irony は皮肉。could have made は実際にはしなかった発言を想定する。|彼女の発言は私たちがそれ以前に失敗したことを暗に示した。|Her remark [implied that we had] failed.|この詩は旅を人生の比喩として使う。|The poem/uses a journey/as a metaphor/for life
The expert warned that a survey alone would not provide proof of a causal link.|専門家は調査だけでは因果関係の証明にならないと警告した。|alone は survey を限定する。proof of は「～の証拠」。|彼女は費用について問い合わせた。|She [inquired about] the cost.|この説明は理論的には可能だ。|This explanation/is possible/from a theoretical/point of view
It is hard to reconcile his public statements with what he says in private.|彼の公式発言と内々に話すこととは、つじつまを合わせにくい。|reconcile A with B は二つの事柄を矛盾なく両立させる。|この取り決めは双方に有利だ。|This arrangement [is advantageous to] both sides.|私たちはその問題の解決方法について意見が一致した。|We/agreed/on a way/to solve the problem
Rather than speculate about the cause, the engineers proceeded to inspect the equipment.|技術者たちは原因をあれこれ推測せず、機器の点検に取りかかった。|speculate about は「～について推測する」。proceed to do は続いて行うことを示す。|彼の名前は名簿から漏れていた。|His name [was omitted from] the list.|彼らは建物に入る前に屋根を調べた。|They/inspected the roof/before entering/the building
She refused to surrender the authority that enabled her to influence hiring decisions.|彼女は採用の決定に影響を与えることを可能にしていた権限を手放すのを拒んだ。|surrender は権限を手放す。influence は他動詞で直後に目的語を置く。|彼の文章は私に強い影響を及ぼした。|His writing [had a strong influence on] me.|彼らは圧力に屈しなかった。|They/refused/to give in/to pressure
What he perceived as anger was in fact grief that she was ashamed to express.|彼が怒りだと受け取ったものは、実際には彼女が表すのを恥じていた悲しみだった。|perceive A as B はAをBと捉える。that は express の目的語。|彼女は音の変化に敏感だ。|She [is sensitive to] changes in sound.|彼の話は聞き手の心に同情を呼び起こした。|His story/aroused compassion/in the hearts/of his listeners
To defend a person's right to speak is not necessarily to approve of what they say.|人の発言する権利を擁護することは、必ずしもその発言内容を支持することではない。|not necessarily は部分否定。defend は権利などを守る。|彼らは攻撃から村を守った。|They [defended the village against] attack.|彼には自分の過ちを認める道徳的な勇気があった。|He/had the moral courage/to admit/his mistake
The two groups united for the sole purpose of preventing a uniform rule from being imposed on everyone.|両団体は全員に一律の規則が課されるのを防ぐというただ一つの目的のために団結した。|sole は唯一の、uniform は一律の。of の後は動名詞。|その方法は理論と実践を組み合わせる。|The method [combines theory with] practice.|彼らの資源の総量には限りがある。|There/is a limit/to the sum/of their resources
Even a rational person may accept an abstract notion without being aware of its practical implications.|理性的な人でさえ、現実に何を意味するかに気づかずに抽象的な考えを受け入れることがある。|without being aware of は「～を認識せずに」。notion は考え。|彼女は将来を楽観している。|She [is optimistic about] the future.|その説明を理解するのは私には難しい。|I/find it hard/to comprehend/the explanation
Only after their infant fell asleep did they realize how little time they had spent together since their marriage.|乳児が眠りについて初めて、結婚以来二人で過ごす時間がいかに少なかったかに気づいた。|Only after ... が文頭に出ると主節が疑問文の語順になる。infant は乳児。|彼らは駅で私たちに別れを告げた。|They [said farewell to] us at the station.|その庭園は日曜日に一般公開されている。|The garden/is open/to the public/on Sundays
What he took for sympathy was barely concealed contempt.|彼が同情だと思ったものは、ほとんど隠しきれていない軽蔑だった。|take A for B はAをBだと思う。barely は「かろうじて」。|彼は妹の成功をねたんでいた。|He [was jealous of] his sister's success.|私たちは彼女の手厚いもてなしに感謝した。|We/thanked her/for her generous/hospitality
The advice I once thought worthless proved invaluable when I had to evaluate my options.|かつて無価値だと思った助言が、選択肢を検討しなければならないときに非常に役立った。|invaluable は価値が計れないほど貴重なこと。worthless と逆の意味。|その提案は慎重に検討する価値がある。|The proposal [is worth considering] carefully.|彼は日課を変える決意をしていた。|He/was determined/to alter/his routine
A policy that even conservative voters wanted to abolish was kept in place by a handful of bureaucrats.|保守的な有権者でさえ廃止を望んだ政策が、一握りの官僚によって維持された。|policy が主語。that 以下は abolish の目的語が抜けた関係節。|その島はかつて外国に統治されていた。|The island [was once governed by] a foreign power.|議会はその税の廃止を決めた。|Parliament/voted/to abolish/the tax
However industrious the farmers were, the soil was no longer fertile enough to produce a good crop.|どれほど農民が勤勉でも、土壌はもう豊作をもたらすほど肥沃ではなかった。|however＋形容詞＋主語＋動詞は譲歩。industrious は勤勉な。|研究班は記録をまとめて本にした。|The team [compiled the records into] a book.|その地域の経済は農業に依存している。|The local economy/depends/heavily/on agriculture
A remedy that relieves physical symptoms does not always remove their cause.|身体の症状を和らげる治療法が必ずしもその原因を取り除くとは限らない。|remedy は治療法。not always は「常に～とは限らない」。|この病気に免疫のある人は少ない。|Few people [are immune to] this disease.|彼は初期症状に気づかなかった。|He/failed to recognize/the early symptoms/of the disease
She remained faithful to a tradition that most of her neighbors had long since abandoned.|近所の人の大半がとうの昔に捨てた伝統を彼女は守り続けた。|faithful to は忠実なこと。long since はとうの昔に。|私たちは早起きに慣れている。|We [are accustomed to getting] up early.|私は彼女の判断力を信頼している。|I/have faith/in her ability/to judge
The challenge is to preserve the landscape without exhausting the resources on which the community depends.|課題は、地域社会が依存する資源を使い果たさずに景観を守ることだ。|on which は depends on の前置詞を前に出した形。exhaust は使い果たす。|危険はこの方法に内在している。|The risk [is inherent in] this method.|この慣習は自然に発展した。|This custom/evolved naturally/over several/generations
With his vision blurred by tears, he could barely see the people fleeing through the rear door.|涙で視界がぼやけ、彼には裏口から逃げる人々がほとんど見えなかった。|with＋名詞＋過去分詞で付帯状況。fleeing は people を説明する。|彼女は画面に視線を固定した。|She [fixed her eyes on] the screen.|彼は決して戻らないと誓った。|He/vowed/never to/return
Even students with an aptitude for languages are prone to mistakes when they are tired.|語学の適性がある学生でも、疲れていると間違いを犯しがちだ。|aptitude for は適性、be prone to は好ましくない傾向。|彼らは破産寸前だった。|They were [on the brink of] bankruptcy.|彼女は進んで責任を引き受けた。|She/was willing/to take/responsibility
The families who sought refuge in the school needed not only food but also information about infant nutrition.|学校に避難した家族には、食料に加えて乳児の栄養に関する情報も必要だった。|seek refuge in は「～に避難する」。nutrition は栄養。|旅人たちは嵐を避けて洞窟に避難した。|The travelers [took refuge from] the storm in a cave.|子供たちは宇宙についての知識を渇望していた。|The children/were thirsty/for knowledge/about space
What appeared to be a steady decline was actually a series of steep drops followed by periods of little change.|着実な減少に見えたものは、実際には急落の後に変化の乏しい時期が続くことの繰り返しだった。|steady は一定の、steep は急激な。followed by は直前の drops を説明する。|この表現は公式の手紙に適している。|This expression [is appropriate for] a formal letter.|二つの計画には著しい違いがある。|There is/a marked difference/between the two/plans
The teacher tried to impart a lesson that no amount of reading alone could teach.|教師は読書だけではいくら本を読んでも学べない教訓を伝えようとした。|impart は知識などを伝える。no amount of ... は量をいくら増やしても無理だという意味。|騒音が私の注意を仕事からそらした。|The noise [distracted me from] my work.|彼は収入の一部を慈善団体に寄付した。|He/donated part/of his income/to charity
The extra pay hardly made up for the time I lost commuting.|通勤で失った時間は割増賃金ではほとんど埋め合わせられなかった。|make up for は埋め合わせる。hardly はほとんど～ない。|結局その知らせは誤りだと分かった。|The news [turned out to be] false.|彼女が申し出を断った理由は分からない。|I/cannot make out/why she/turned down/the offer
He made light of the difficulties his parents faced in making ends meet.|彼は両親が家計をやりくりする上で直面していた苦労を軽く見ていた。|make light of は軽視する、make ends meet は収支を合わせる。|彼女はわざわざ私を手伝ってくれた。|She [went out of her way] to help me.|私たちは京都経由で帰った。|We/returned home/by way/of Kyoto
She found it hard to part with the watch her father had passed on to her.|父親が譲ってくれた腕時計を手放すのは彼女にはつらかった。|part with は所有物を手放す。pass A on to B はAをBに譲る。|技術の進歩についていくのは難しい。|It is hard to [keep up with] advances in technology.|私たちは夜明け前に出発した。|We/set off/before the sun/came up
He pressed his palm against his chest while the nurse felt his pulse at the wrist.|看護師が手首で脈を取っている間、彼は手のひらを胸に押し当てた。|palm は手のひら、chest は胸、wrist は手首。|彼女は氷の上で足首をひねった。|She [twisted her ankle on] the ice.|彼はあごをこぶしに乗せた。|He/rested/his chin/on his fist
The copy was so elaborate that even a dealer proficient in identifying fakes mistook it for the genuine article.|その複製は非常に精巧で、偽物を見分けるのに熟練した業者でさえ本物と間違えた。|proficient in は熟練していること。mistake A for B はAをBと取り違える。|彼女は純粋に好奇心からそうした。|She did it [out of sheer] curiosity.|その模様は見た目よりはるかに複雑だった。|The pattern/was far/more intricate/than it seemed
The new bridge made the island accessible to visitors but did little to narrow the gap between rich and poor.|新しい橋で観光客は島に行けるようになったが、貧富の差はほとんど縮まらなかった。|make A accessible to B はBがAを利用できるようにする。do little to はほぼ役に立たない。|参加者は無作為に選ばれた。|The participants [were selected at] random.|彼は家族のために安全な場所を確保しようとした。|He/tried to secure/a safe place/for his family
The candidate proposed an innovative way to facilitate discussion among students who seldom spoke in class.|その候補者は、授業中めったに発言しない学生同士の議論を促す斬新な方法を提案した。|facilitate は物事を容易にし促進する他動詞。innovative は革新的な。|彼は上級講座に申し込んだ。|He [signed up for] an advanced course.|その本がきっかけで私は英語を勉強した。|The book/inspired me/to study/English
The journalist who covered the trial was on leave when the fine was announced.|裁判を取材した記者は罰金が発表されたとき休暇中だった。|cover は取材する、on leave は休暇中、fine は罰金という多義語。|その提案は私には奇妙に思われた。|The proposal [struck me as] odd.|彼女は姉と小さな会社を経営している。|She/runs/a small company/with her sister
The strategy that united the two allies was considered revolutionary at the time.|その二つの同盟国を結びつけた戦略は当時、画期的だと考えられていた。|ally の複数形は allies。consider A B の受動態でBは形容詞。|地球は太陽の周りを公転する。|The earth [revolves around] the sun.|兵士たちは式典の間ずっと直立していた。|The soldiers/remained upright/throughout/the ceremony
The task was seemingly simple, yet the result was somewhat different from what we expected.|課題は一見単純だったが、結果は予想といくらか違っていた。|seemingly は見かけ上、somewhat は程度がいくらか。yet が逆接。|例えば、ミツバチは踊りで意思を伝える。|[For instance], bees communicate by dancing.|理由は一つ、すなわち時間不足だ。|There is/one reason,/namely,/a lack of time
The claim rests on the premise that differences in performance can be ascribed entirely to effort.|その主張は成績の違いをすべて努力の差に帰せるという前提に基づく。|premise は前提。ascribe A to B の受動態に注意する。|彼らは深刻な水不足に対処しなければならなかった。|They had to [contend with] a severe water shortage.|私はその説明の正確さに懐疑的だ。|I/am skeptical/about the accuracy/of that explanation
The committee demanded tangible evidence that the company had adhered to the rules.|委員会は会社が規則を守ってきたことを示す具体的な証拠を求めた。|tangible は具体的で確かめられること。adhere to は遵守する。|委員会は厳格に規則を守った。|The committee [adhered strictly to] the rules.|その結果は説明がつかなかった。|The result/defied/every attempt/at explanation
An arbitrary limit on prices may do little to curb demand when supplies are scarce.|供給が乏しいとき、恣意的な価格制限は需要を抑えるのにほとんど役立たないかもしれない。|arbitrary は確かな根拠のない、curb は抑制する。|彼らはその問題について合意に達した。|They [reached a consensus on] the issue.|この植物は私が育った島の原産だ。|This plant/is indigenous/to the island/where I grew up
With the advent of radio, a single speech could reach a gigantic audience, but its impact was hard to measure.|ラジオの出現によって一度の演説で非常に多くの聴衆に語りかけられるようになったが、その影響は測りにくかった。|with the advent of は「～の出現に伴って」。its impact は measure の意味上の目的語。|研修への出席は全職員に義務づけられている。|Attendance at the training [is mandatory for] all staff.|彼女はその後の出来事を筋道立てて説明した。|She/gave a coherent account/of the subsequent/events`.split('\n');

export const vocabularyTests = rows.map((line, index) => {
  const [translation, sampleAnswer, explanation, japanese, sentence, cue, sequence] = line.split('|');
  const [before, answer, after] = sentence.split(/\[([^\]]+)\]/);
  const words = answer.split(' ');
  const hints = words.map(w => w[0] + '…').join(' ');
  const chunks = sequence.split('/');
  const id = 's-tekki-check-' + (index + 1);
  return {
    id, title: 'Chapter ' + (index + 1), collection: '鉄壁 確認テスト',
    questions: [
      { id: id + '-translation', number: 1, kind: 'translation', language: 'en',
        instruction: '和訳｜文全体を日本語に訳し、模範解答と比較してください。',
        prompt: translation, sampleAnswer, explanation },
      { id: id + '-gap', number: 2, kind: 'phrase', language: 'ja', applied: true,
        instruction: '穴埋め英作文｜頭文字を手がかりに、空欄の' + words.length + '語を入力してください。',
        prompt: japanese + '\n' + before + '〔 ' + hints + ' 〕' + after,
        answerFields: [{ label: '空欄の英語', answer, format: 'phrase' }],
        explanation: '完成文　' + before + answer + after + '\n' + notes[index] },
      { id: id + '-order', number: 3, kind: 'reorder', language: 'ja', applied: true,
        instruction: '並べ替え｜日本語に合うように語句をタップ。選んだ語句を押すと取り消せます。',
        prompt: cue, chunks, answerFields: [{ label: '英文', answer: chunks.join(' ') }],
        explanation: '完成文　' + chunks.join(' ') + '.' },
      ...chapterPractice(index, id),
    ],
  };
});
