// POS key, sentence with target, meaning, word formation, syntactic evidence.
const sets = `#語尾から見抜く基本の型
A|The committee rejected an [implausible] explanation.|もっともらしくない|im- は否定。plausible の -ible が形容詞の目印で、否定しても品詞は同じ。|後ろの名詞 explanation を修飾する。
N|The sudden [deterioration] of the roof worried us.|悪化、劣化|deteriorate「悪化する」から -ion で変化を表す名詞になる。|形容詞 sudden に修飾され、of the roof とともに主語になる。
D|The two accounts differ [substantially].|大幅に|substantial「かなりの」に -ly が付いて程度を表す。|動詞 differ に「どの程度違うか」を加える。
V|These measures may [intensify] the conflict.|激化させる|intense「激しい」と結び付ける。-ify は「～にする」を表す動詞の語尾。|助動詞 may の直後に原形が来て、the conflict を目的語にとる。
N|Her [reluctance] to speak was understandable.|気の進まないこと|reluctant「気が進まない」の -ant が -ance に替わり、状態の名前になる。|所有格 Her の後で、to speak がその内容を示す。
A|The results remain [inconclusive].|決め手に欠ける|in- は否定。conclusive「決定的な」の -ive が品詞の目印。|remain の後で主語の状態を説明する補語。
V|The editor tried to [simplify] the argument.|単純にする|simple「単純な」から -ify で動作を表す語に変わる。|tried to の後に原形が入り、the argument を目的語にとる。
D|The two policies are [otherwise] identical.|ほかの点では|other に、仕方や点を表す -wise が付いた形。-ly がなくても副詞になれる。|identical を修飾し、どの点で同じなのかを限定する。
A|A [hazardous] substance was found in the soil.|危険な|hazard「危険」に、性質を表す -ous が付く。|冠詞 A と名詞 substance の間で、その物質の性質を示す。
D|The witness spoke [hesitantly].|ためらいながら|hesitate → hesitant「ためらいがちな」→ hesitantly。最後の -ly が決め手。|spoke に話し方を付け加える。
N|The merger caused widespread [resentment].|憤り|resent「憤る」に -ment が付いて感情の名前になる。|widespread に修飾され、caused の目的語になる。
V|Small errors can [accumulate] over time.|蓄積する|-ate で終わる動詞の一例。名詞形は accumulation。|can の後で、errors がどうなるかを表す。
V|The team hopes to [stabilize] the currency.|安定させる|stable「安定した」に対応する動詞。-ize は「その状態にする」の目印。|hopes to の後で the currency を目的語にとる。
A|We need a [coherent] account of the incident.|筋の通った|-ent は性質を表す形容詞によく現れる。名詞形は coherence。|account がどんな説明なのかを示す。
N|The [scarcity] of water forced families to move.|不足、希少性|scarce「乏しい」に -ity が付いて状態の名前になる。|The の後にあり、of water とともに主語をつくる。
D|The treatment was [remarkably] effective.|驚くほど|remarkable の末尾 -ble が -bly に変わった形。|形容詞 effective の程度を強める。
N|The discovery sparked [curiosity] among students.|好奇心|curious「知りたがる」に対応する名詞。-ity は性質や状態を表す。|sparked の目的語で、何を引き起こしたかを示す。
V|The changes could [broaden] access to education.|広げる|broad「広い」に -en を付けると変化を表す。|could の後で access を目的語にとる。
D|The two species evolved [independently].|互いに独立して|in- は否定。independent「独立した」に -ly を付ける。|進化の仕方を表し、evolved を修飾する。
A|The drug had a [beneficial] effect.|有益な|benefit「利益」と同じ語族。-ial は性質を示す形容詞の語尾。|名詞 effect の性質を表す。
#否定・反対を表す接頭辞
N|The report revealed a serious [discrepancy].|食い違い|-ancy は状態を表す名詞の語尾。形容詞形は discrepant。|a serious の後で、明らかになった事柄を示す。
V|A lack of sleep can [impair] judgment.|損なう|語頭の im- だけでは判定できない。名詞 impairment から -ment を除いた形に注目。|can に続き、judgment を目的語にとる。
A|His decision proved [irreversible].|元に戻せない|ir- は r の前に来る否定の接頭辞。reversible の -ible が品詞を示す。|proved の後で主語 decision の性質を述べる。
D|The two issues are [inextricably] linked.|切り離せないほど|in- は否定。inextricable「切り離せない」の -ble が -bly に変化。|linked を修飾して結び付きの強さを示す。
A|There was an [illegible] signature on the form.|判読できない|il- は l の前に来る否定の接頭辞。legible「読める」の -ible に注目。|signature を修飾する。
N|An [imbalance] between supply and demand emerged.|不均衡|im- は否定。balance は名詞にも動詞にもなるので、語頭だけで決めない。|An に続き、emerged の主語になっている。
D|He had [inadvertently] deleted the file.|うっかり|inadvertent「不注意な」の -ent にさらに -ly が付く。|had と deleted の間で削除の仕方を説明する。
V|The findings [contradict] our assumptions.|矛盾する|contra- は「反対に」。名詞 contradiction の -ion を外すと動詞形が見える。|複数主語 findings に続き、our assumptions を目的語にとる。
D|The law was [unevenly] applied.|不均等に|un- ＋ even ＋ -ly。否定の un- と様子を示す -ly を分けて読む。|applied を修飾する。
N|Her [inability] to concentrate worried her.|できないこと|in- で ability「能力」を否定しても、語尾 -ity は残る。|Her の後で、to concentrate ができないことの内容を示す。
V|The new evidence may [invalidate] the conclusion.|無効にする|invalid「無効な」に -ate を付けて、その状態にする動作を表す。|may の後で the conclusion に働きかける動作を示す。
A|The evidence was [insufficient] to support the claim.|不十分な|in- で sufficient「十分な」を否定。語尾の -ent は形容詞の手がかり。|was の後で evidence の状態を示す。
N|The [irregularity] of the payments raised doubts.|不規則さ|ir- ＋ regular ＋ -ity。irregular「不規則な」を性質の名前に変えている。|The と of の間で主語の中心になる。
A|The judge remained [impartial].|公平な|im- は否定。partial には「ひいきする」という意味があり、-ial が形容詞の目印。|remained の後で judge のあり方を説明する。
V|These fees may [discourage] applicants.|意欲をそぐ|dis- が courage「勇気」に付いて、ここでは勇気を失わせる働きを表す。|may の後で applicants を目的語にとる。
D|The result was [undeniably] important.|否定しようもなく|deny → undeniable「否定できない」→ undeniably。最後の -bly に注目。|important を強める。
V|A single example can [disprove] the claim.|誤りを証明する|dis- が prove「証明する」に反対の意味を加える。動詞のまま使う。|can の直後にあり、the claim が目的語。
N|The policy exposed deep social [inequality].|不平等|in- ＋ equal ＋ -ity。最後の -ity が状態を表す名詞をつくる。|social に修飾され、exposed の目的語になる。
A|We face an [unprecedented] challenge.|前例のない|precedent「前例」に対応する形。un- と -ed で「前例をもたない」という性質を表す。|challenge を修飾する。
D|She reacted [irrationally] to the criticism.|非合理的に|ir- で rational を否定し、-ly で行動の仕方を表す。|reacted を修飾する。
#再び・過不足・境界を表す接頭辞
V|We must [reassess] the risks.|再評価する|re-「再び」＋ assess「評価する」。名詞なら reassessment。|must の直後で the risks を目的語にとる。
D|The findings are [internationally] recognized.|国際的に|inter-「～の間」＋ national ＋ -ly。最後の -ly が働きを決める。|recognized を修飾し、認められている範囲を示す。
N|The city faces a [shortage] of affordable housing.|不足|short「足りない」に -age を付けて、不足という状態を表す。|a に続き、of 以下が何の不足かを示す。
A|The two systems are [interdependent].|相互に依存している|inter- は「互いに」。dependent の -ent が性質を表す。|are の後で二つのシステムの関係を述べる。
V|Many people [underestimate] the cost of repairs.|過小評価する|under-「不十分に」＋ estimate。estimate は名詞にもなるので文型も見る。|主語 Many people に続き、the cost が目的語になる。
N|The project requires close [coordination].|連携、調整|co- は「共に」。coordinate「調整する」から -ion で行為の名前になる。|形容詞 close に修飾され、requires の目的語になる。
A|We need an [interdisciplinary] approach.|学問分野を横断する|inter- と discipline「専門分野」に注目。-ary が付いた disciplinary は形容詞。|approach を修飾する。
D|The current flows [westward] at this time of year.|西へ|west に方向を表す -ward が付く。westward movement のように名詞の前なら形容詞にもなる。|ここでは flows に流れの向きを加える。
N|The speech contained a serious [misrepresentation] of the facts.|誤った説明、歪曲|mis-「誤って」＋ representation。-ation は表す行為やその結果を指す。|a serious に続き、of the facts が対象を示す。
D|The costs were [grossly] underestimated.|甚だしく|gross「甚だしい」＋ -ly。ここでは程度を強調する。|underestimated を修飾する。
V|A delay could [undermine] public confidence.|徐々に損なう|under-「下から」と mine「掘る」。土台を掘り崩すイメージから、信頼を弱める意味になる。|could の後で public confidence を目的語にとる。
A|The article contains several [misleading] comparisons.|誤解を招く|mis-「誤って」＋ lead ＋ -ing。人を誤った方向に導く性質を表す。|comparisons を修飾し、進行形の述語にはなっていない。
D|The law applies [retroactively] to earlier contracts.|過去にさかのぼって|retro-「後ろへ」＋ active ＋ -ly。retroactive は「遡及的な」。|applies を修飾し、どの時点まで適用されるかを示す。
V|We cannot [overlook] this discrepancy.|見過ごす|over- ＋ look。ここでは「上から見渡す」ではなく「見落とす」の意味。|cannot の直後で this discrepancy が目的語。
A|There is a [substantial] gap between the estimates.|かなりの|語頭の sub- だけで意味を決めず、-ial と名詞形 substance の関係に注目。|gap の大きさを示す。
N|The [redistribution] of wealth remains controversial.|再分配|re-「再び」＋ distribution「分配」。-ion がついた行為の名前。|The の後で、remains の主語の中心になる。
A|The company adopted a [multinational] strategy.|多国籍の、複数の国にまたがる|multi-「多くの」＋ nation ＋ -al。名詞 nation が性質を表す形に変わっている。|strategy を修飾する。multinational は「多国籍企業」という名詞にもなる。
V|The results may [outweigh] the risks.|上回る|out- は動詞に付くと「～をしのぐ」の意味を表す。weigh は重さを量る動詞。|may に続き、比較の対象 the risks を目的語にとる。
D|The border was drawn [arbitrarily].|恣意的に|arbitrary「恣意的な」の語末の y を i に替えて -ly を付ける。|drawn を修飾し、境界線の引き方を示す。
N|The two accounts show a striking [resemblance].|類似|resemble「似ている」に -ance が付いて、似ていることを表す。|a striking の後で show の目的語になる。
#語尾の重なりと派生語
D|The rules were enforced [inconsistently].|一貫性を欠いて|in- ＋ consistent ＋ -ly。-ent までなら形容詞だが、さらに -ly が付く。|enforced に規則の運用の仕方を加える。
A|The evidence is [circumstantial].|状況に基づく、間接的な|circumstance「状況」と同じ語族で、-ial が性質を示す。|is の後で evidence の種類を述べる。
V|They plan to [decentralize] decision-making.|分散させる|de- はここでは集中を解く働き。central ＋ -ize で動詞をつくる。|plan to に続き、decision-making が目的語。
N|The [unpredictability] of the weather concerns pilots.|予測の難しさ|predict → predictable → unpredictable → unpredictability。-able が -ability になると性質の名前になる。|The に続き、concerns の主語の中心になる。
A|The plan is economically [feasible].|実行可能な|-ible は可能性を表す形容詞によく見られる。名詞形は feasibility。|副詞 economically に修飾され、plan の性質を示す。
N|We questioned the [legitimacy] of the decision.|正当性|legitimate「正当な」に対応する名詞。語末の -acy は状態や性質を表す。|the の後で questioned の目的語の中心になる。
D|Her remarks were [deliberately] vague.|意図的に|deliberate は「意図的な」という形容詞。-ly が付くと意図の有無を表す副詞になる。|vague を修飾する。
V|The report could [demystify] the process.|わかりやすく解き明かす|de- で mystify「煙に巻く」の作用を取り除く。-ify は動詞の目印。|could に続き、the process が目的語。
N|The town suffered severe [impoverishment].|貧困化|impoverish「貧しくする」に -ment が付いて変化の結果を表す。|severe に修飾され、suffered の目的語になる。
V|The proposal would [empower] local communities.|権限を与える|em- は en- の変化形。名詞 power に付いて「力を与える」という動詞になる。|would の直後で、local communities が権限を受ける側。
D|The island is [geographically] isolated.|地理的に|geography → geographical → geographically。形容詞の -al の後に -ly が続く。|isolated を修飾し、どの面で孤立しているかを示す。
A|The two accounts are [incompatible].|両立しない|in-「否定」＋ compatible。-ible は形容詞をつくる語尾。|are の後で二つの説明の関係を述べる。
V|The new rules could [disqualify] several candidates.|資格を奪う|dis- が qualify「資格を与える」の意味を反転させる。語尾は -ify。|could の直後で several candidates を目的語にとる。
A|The ruling had [far-reaching] consequences.|広範囲に及ぶ|far と reaching を組み合わせた複合形容詞。-ing はここでは性質を表す。|consequences を修飾する。
N|The [interdependence] of these markets is growing.|相互依存|inter-「相互に」＋ dependence。interdependent の -ent と名詞の -ence を比べる。|of these markets とともに is growing の主語をつくる。
D|The noise became [increasingly] distracting.|ますます|increase → increasing → increasingly。-ing の後の -ly が決め手。|distracting の程度が増すことを示す。
A|We found the estimate [unreliable].|信頼できない|un- ＋ reliable。rely の y を i に替えて -able を付けると「頼れる」になる。|found の目的語 the estimate の性質を述べる補語。
D|The sample was [disproportionately] large.|不釣り合いなほど|disproportionate「釣り合わない」に -ly が付いて程度を表す。|形容詞 large を修飾する。
V|The policy may [exacerbate] existing tensions.|悪化させる|-ate で終わる動詞。名詞形 exacerbation と対にして覚える。|may の後で existing tensions を目的語にとる。
N|The [sustainability] of the project is uncertain.|持続可能性|sustain「維持する」→ sustainable → sustainability。-ability は可能性を表す名詞の語尾。|of the project とまとまって is の主語になる。
#語尾の例外と文脈での判別
A|The report offers a [scholarly] analysis.|学術的な|scholar「学者」という名詞に -ly が付いた形。「学者らしい」という性質を表す。|analysis を直接修飾するので、ここでの -ly は形容詞の語尾。
V|We must [differentiate] facts from opinions.|区別する|-ate は動詞の手がかり。名詞形は differentiation。|must の後にあり、differentiate A from B で「AとBを区別する」。
N|A [refusal] to negotiate could be costly.|拒否|-al は形容詞だけでなく、refuse「拒否する」から行為の名前もつくる。|A に続き、to negotiate とともに主語になる。
D|The committee meets [quarterly].|四半期ごとに|quarter「4分の1」に -ly が付いた語。quarterly report なら形容詞にもなる。|ここでは meets に頻度を加えている。
N|Her [withdrawal] from the race surprised everyone.|撤退、辞退|withdraw「退く」に -al が付いて行為の名前をつくる。|Her の後で、surprised の主語の中心になる。
A|The change had a [costly] side effect.|大きな損失を伴う|名詞 cost に付く -ly は、費用や犠牲が大きいという性質を表す。|side effect を修飾している。
D|The two versions differ [fundamentally].|根本的に|fundamental の -al の後に副詞をつくる -ly が続く。|differ を修飾し、違いがどの程度深いかを示す。
V|The witness refused to [elaborate] on the claim.|詳しく説明する|-ate で終わる elaborate には「精巧な」という形容詞の用法もある。|refused to の後なので動詞。elaborate on で「～を詳しく述べる」。
A|The delay was [untimely].|時機の悪い|un- で timely「時宜を得た」を否定。time に付いた -ly は性質を表す。|was の後で delay の性質を述べる。
D|Applications must be submitted [electronically].|電子的な方法で|electronic のような -ic で終わる形容詞は、-ically の形で副詞になることが多い。|submitted を修飾して提出方法を示す。
V|These reforms could [enrich] public debate.|豊かにする|en- が形容詞 rich に付いて「～にする」という動詞をつくる。|could の後に原形が来て public debate が目的語になる。
N|The [applicant] submitted two references.|応募者|-ant は形容詞にも、人を表す名詞にも付く。apply「応募する」と関連づける。|The の後で、submitted の主語として人を指す。
D|The committee will [henceforth] meet in private.|今後は|hence「今から」と forth「先へ」が合わさった語。-ly のない時の副詞。|will と meet の間で、いつからそうするのかを示す。
N|The [survival] of the species depends on rainfall.|生存|survive「生き残る」から -al で行為や状態の名前をつくる。|The と of の間にあり、depends の主語の中心になる。
A|The board proposed an [alternative] route.|代わりの|-ive が性質を表す。alternative は単独で「選択肢」という名詞にもなる。|ここでは route が名詞の中心で、alternative はその種類を示す。
V|Local laws [regulate] the use of pesticides.|規制する|語尾 -ate に注目。名詞形は regulation、形容詞形は regulatory。|複数主語 Local laws に続き、the use が目的語。
V|The two reports [complement] each other.|補い合う|-ment で終わっても動詞として使える語。名詞なら「補完するもの」を意味する。|主語 The two reports と目的語 each other の間で述語になる。
D|The two wheels rotate [counterclockwise].|反時計回りに|counter- は「逆に」、-wise は向きや仕方を示す。counterclockwise rotation なら形容詞。|ここでは動詞 rotate に回転の向きを加える。
N|A [representative] attended the hearing.|代表者|-ative で終わる語には性質を表す用法と人を指す用法がある。|A の後でそのまま attended の主語になり、人を指している。
A|They reached a [tentative] agreement.|暫定的な|-ive は性質を表す形容詞に多い。副詞なら tentatively。|agreement がまだ最終決定ではないことを示す。`;

const labels = { N: '名詞', V: '動詞', A: '形容詞', D: '副詞' };
export const affixSets = sets.slice(1).split('\n#').map((set, index) => {
  const [name, ...rows] = set.split('\n');
  const id = 's-affixes-' + (index + 1);
  const questions = rows.map((row, i) => {
    const [key, example, meaning, morphology, syntax] = row.split('|');
    const word = example.match(/\[([a-z-]+)\]/)[1];
    const sentence = example.replace('[' + word + ']', word);
    return {
      id: 'affix-' + word, number: i + 1, kind: 'affix', language: 'en', applied: true,
      prompt: word, example, showExample: index === 4,
      instruction: index === 4 ? '例文中の太字の語の品詞を選んでください。'
        : '接頭辞・接尾辞を手がかりに品詞を選んでください。迷ったら例文で用法を確認できます。',
      choices: Object.values(labels), answer: Object.keys(labels).indexOf(key),
      explanation: word + '「' + meaning + '」は' + labels[key] + '。\n' + morphology + '\n' + sentence + '\n' + syntax,
    };
  });
  return { id, title: 'Set ' + (index + 1) + '　' + name, collection: '難単語の品詞判定', questions };
});
