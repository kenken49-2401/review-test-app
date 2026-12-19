// Education Tosho, 高等学校 政治・経済 (政経006-901).
// All cross-references below are anchored in the printed pages of the book;
// they point to the underlying concept, not the exam's source figures.
export const seikeiTextbookEdition='教育図書『高等学校 政治・経済』政経006-901';
const verifiedConcepts=[
 [16,/住民自治|団体自治|シビル[・･]?ミニマム|地方自治の本旨|民主主義の学校/],
 [17,/二元代表制|法定受託事務|自治事務|議会.{0,4}再議|首長.{0,20}不信任/],
 [18,/イニシアティブ|リコール|直接請求|吉野川|三割自治|三位一体の改革|地方交付税|国庫支出金|自主財源|依存財源/],
 [18,/住民投票/,/地方自治特別法|地方特別法|憲法.{0,2}95条/],
 [19,/ふるさと納税|平成の大合併|地方分権一括法|自治基本条例|オンブズマン|地方債/],
 [20,/議院内閣制|内閣不信任|総辞職|政令|国務大臣.{0,20}過半数|内閣総理大臣.{0,10}指名/,/イギリス|イギリス型|英国|ドイツ|フランス/],
 [21,/行政委員会|内閣法制局|独立行政法人|内閣提出法案|議員立法|中央省庁再編|内閣官房/],
 [22,/行政国家|委任立法|天下り|許認可権/],
 [23,/行政手続法|情報公開法|内閣人事局|デジタル庁|道路公団.{0,15}民営化|特殊法人.{0,15}民営化|国鉄.{0,15}民営化|郵政民営化/],
 [24,/唯一の立法機関|国権の最高機関|二院制.{0,15}(?:衆議院|参議院)/],
 [25,/不逮捕特権|免責特権|衆議院の優越|予算.{0,7}先議|両院協議会|国政調査権|弾劾裁判所/],
 [26,/通常国会|臨時国会|特別国会|緊急集会|公聴会|党議拘束/],
 [27,/党首討論|ねじれ国会|国会審議活性化法/],
 [32,/55年体制|派閥政治|金権政治/],
 [33,/ロッキード事件|細川内閣|細川護熙|村山内閣|村山富市|鳩山由紀夫/],
 [34,/普通選挙|秘密選挙|小選挙区制|大選挙区制|中選挙区制|比例代表制|重複立候補|非拘束名簿式/],
 [35,/一(?:票|票の)格差|ドント方式|ドント式|政党交付金|政治資金規正法|期日前投票|アダムズ方式|インターネット.{0,8}選挙運動/],
 [42,/欽定憲法|民定憲法|天皇主権|法律の留保|マッカーサー草案|治安維持法|明治憲法.{0,10}臣民/],
 [43,/象徴天皇制|国事行為|硬性憲法|憲法改正|憲法審査会|国の交戦権|戦力の不保持/],
 [46,/思想[・･]?良心の自由|政教分離|信教の自由|学問の自由|三菱樹脂|愛媛玉ぐし料|家永教科書|教科書検定/],
 [47,/令状主義|黙秘権|罪刑法定主義|遡及処罰|正当な補償|職業選択の自由|経済活動の自由/],
 [48,/生存権|朝日訴訟|プログラム規定説|法的権利説|義務教育.{0,10}無償/],
 [49,/労働三権|団結権|団体交渉権|団体行動権|勤労権|請願権|国家賠償請求権|刑事補償請求権|地方自治特別法|地方特別法|憲法.{0,2}95条/],
 [52,/違憲審査権|司法権の独立|国民審査|再審制度|三審制|最高裁.{0,14}長官.{0,10}(?:指名|任命)/],
 [53,/統治行為論|砂川事件|裁判員制度|裁判員裁判|検察審査会|取調べの可視化|性別変更.{0,5}手術要件|孔子廟/],
 [110,/公開市場操作|買いオペ|売りオペ|最後の貸し手|無担保コールレート|政府の銀行|銀行の銀行|発券銀行/],
 [111,/ゼロ金利政策|量的緩和|量的[・･]?質的金融緩和|マイナス金利|マネタリーベース|インフレ[・･]?ターゲット|財政ファイナンス/],
 [146,/拒否権|常任理事国|集団安全保障|平和のための結集決議|武力行使の禁止/,/大統領.{0,10}拒否権|法案.{0,5}拒否権/],
 [147,/平和維持活動|事務総長|経済社会理事会|信託統治理事会|国連総会/],
 [164,/比較生産費説|比較優位|垂直的分業|水平的分業|幼稚産業保護|第[一二]次所得収支|資本移転等収支/],
 [165,/円高|円安|ドル高|ドル安/,/購買力平価の計算|購買力平価は1ドル何円/],
 [166,/ブレトン[・･]?ウッズ|ニクソン[・･]?ショック|スミソニアン合意|キングストン合意|特別引出権|ウルグアイ[・･]?ラウンド|ドーハ[・･]?ラウンド|マーストリヒト条約|欧州中央銀行/],
 [167,/最恵国待遇|北米自由貿易協定|南米南部共同市場|アジア太平洋経済協力会議|環太平洋パートナーシップ|地域的な包括的経済連携|経済連携協定|自由貿易協定/],
];
const verifiedSpecialCases={
 // Relevant term but an unverified fact, a different meaning, or a different
 // topic entirely (e.g. recall of merchandise vs. recall of an official).
 's-center-seikei-2020-follow-q6-tf-2':[],
 's-center-seikei-2020-main-q5-tf-4':[],
 's-center-seikei-2017-main-q26-tf-2':[],
 's-center-seikei-2016-follow-q18-tf-4':[],
 's-center-seikei-2016-main-q24-tf-2':[],
 's-center-seikei-2019-follow-q11-tf-4':[],
 's-center-seikei-2020-follow-q24-tf-2':[],
 's-center-seikei-2017-follow-q14-tf-4':[],
 's-center-seikei-2011-main-q15-tf-2':[],
 's-center-seikei-2012-follow-q5-tf-4':[],
 's-center-seikei-2020-follow-q26-tf-1':[],
 's-center-seikei-2014-main-q5-tf-3':[],
 's-center-seikei-2013-main-q32-tf-4':[],
 's-center-seikei-2019-follow-q22-tf-4':[],
 's-center-seikei-2012-main-q9-tf-2':[18],
 's-center-seikei-2016-main-q8-tf-4':[18],
 's-center-seikei-2020-main-q18-matching-field-2':[18],
 's-center-seikei-2010-main-q10-tf-4':[18],
 's-center-seikei-2010-main-q19-tf-4':[49],
 's-center-seikei-2018-follow-q3-tf-1':[49],
 's-center-seikei-2016-main-q8-tf-2':[49],
 's-center-seikei-2014-follow-q30-tf-1':[49],
 's-center-seikei-2019-follow-q25-matching-part-1':[18],
 's-center-seikei-2019-follow-q25-matching-part-2':[19],
 's-center-seikei-2019-main-q15-matching-part-2':[165],
 's-center-seikei-2019-main-q15-matching-part-3':[165]
};
export function seikeiTextbookPages(q) {
 const from=q?.provenance;
 if(/^s-photoquiz-261207-(?:82[5-9]\d|8300)-q\d+$/.test(q?.id??'')&&from?.verificationStatus==='写真と照合'){
  const source=from.originalSource?.match(/IMG_(\d+)、(\d+)[–－-](\d+)ページ/u);
  if(source&&q.id.split('-')[3]===source[1])return [source[2]+'–'+source[3]];
 }
 if(!q?.choicePractice)return [];
 if(Object.hasOwn(verifiedSpecialCases,q.id))return verifiedSpecialCases[q.id].map(String);
 // Require the checked concept in both question and rationale. A shared section
 // number or mention only in an exam's introduction does not establish a page.
 const core=q.originalQuestion??q;
 const questions=[core.prompt,core.choiceVariant?.prompt].filter(Boolean).join('。');
 const reasons=[core.explanation,core.choiceVariant?.explanation].filter(Boolean).join('。');
 const both=questions+'。'+reasons;
 const matching=verifiedConcepts.flatMap(([page,term,exclude])=>term.test(questions)&&term.test(reasons)&&!exclude?.test(both)?[page]:[]);
 const distinct=[...new Set(matching)];
 return distinct.length<=3?distinct.map(String):[];
}
export function seikeiTextbookReview(q,el){
 const pages=seikeiTextbookPages(q);
 if(!pages.length)return null;
 const aside=el('aside',null,'choice-review-refs');
 aside.append(el('strong','教科書 '+pages.map(p=>'p.'+p).join('・')),el('p',seikeiTextbookEdition,'muted'));
 return aside;
}
