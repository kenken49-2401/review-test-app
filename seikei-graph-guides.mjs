// Source identifiers point to the original exam pages in seikei-figure-data.mjs.
// Candidate order follows the question, or a neutral subject order; never derive
// it from the answer key. Persist this display data on NEW questions so an old
// archived question does not silently acquire today's clue or answer key.
const bank = {
 '2013-follow-q1': ['A〜D', '民間消費／民間投資／政府支出／財貨・サービスの純輸出（輸出額－輸入額）', 'A：政府支出／B：財貨・サービスの純輸出／C：民間投資／D：民間消費'],
 '2016-follow-q5': ['A〜D', '液化天然ガス（LNG）／原子力／石炭／石油等', 'A：原子力／B：石油等／C：液化天然ガス（LNG）／D：石炭'],
 '2015-follow-q6': ['A〜D', 'アメリカ／中国／日本／ドイツ', 'A：アメリカ／B：日本／C：ドイツ／D：中国'],
 '2014-main-q6': ['A〜D', '貿易収支／サービス収支／所得収支／経常移転収支', 'A：貿易収支／B：所得収支／C：経常移転収支／D：サービス収支'],
 '2013-follow-q26': ['A〜D', 'パート／アルバイト／労働者派遣事業所の派遣社員／契約社員・嘱託', 'A：パート／B：アルバイト／C：契約社員・嘱託／D：労働者派遣事業所の派遣社員'],
 '2015-main-q27': ['A〜D', '日本／韓国／中国／ブラジル', 'A：中国／B：ブラジル／C：韓国／D：日本'],
 '2018-follow-q33': ['A〜D', '消費税／所得税／相続税／法人税', 'A：所得税／B：法人税／C：消費税／D：相続税'],
 '2014-main-q28': ['A・B', '衆議院議員総選挙／参議院議員通常選挙', 'A：参議院議員通常選挙／B：衆議院議員総選挙'],
 '2010-main-q7': ['①〜④', '議員提出法案の提出数／議員提出法案の成立数／内閣提出法案の提出数／内閣提出法案の成立数', '①：内閣提出法案の提出数／②：内閣提出法案の成立数／③：議員提出法案の提出数／④：議員提出法案の成立数'],
 '2019-main-q5': ['A〜C', 'ブラジル／ロシア／インド／中国／南アフリカ（この5か国のうち3か国）', 'A：中国／B：ロシア／C：ブラジル'],
 '2020-main-q13': ['A〜C', 'アメリカ／スウェーデン／フランス', 'A：フランス／B：スウェーデン／C：アメリカ'],
 '2013-follow-q18': ['A〜C', '完全失業率／労働組合の推定組織率／地方裁判所で新たに受け付けた労働関係の民事訴訟件数', 'A：労働組合の推定組織率／B：労働関係の民事訴訟件数／C：完全失業率'],
 '2020-follow-q18': ['A〜C', '社会保障関係費／国債費／公共事業関係費', 'A：国債費／B：公共事業関係費／C：社会保障関係費'],
 '2017-main-q3': ['A〜C', '資本／社会資本／税・社会保険料', 'A：税・社会保険料／B：資本／C：社会資本'],
 '2015-main-q15': ['A〜D', '男性の正規雇用／男性の非正規雇用／女性の正規雇用／女性の非正規雇用', 'A：男性の正規雇用／B：男性の非正規雇用／C：女性の正規雇用／D：女性の非正規雇用'],
 '2014-main-q12': ['時期A〜D', 'バブル崩壊／世界金融危機／第一次石油危機／プラザ合意後の円高不況', 'A：第一次石油危機／B：プラザ合意後の円高不況／C：バブル崩壊／D：世界金融危機'],
};
export function withGraphGuide(q) {
 const id=q.choicePractice?.id?.replace(/^s-center-seikei-/,'');
 const entry=bank[id]; if(!Array.isArray(entry))return q;
 const [labels, terms, solution]=entry;
 return {...q,graphGuide:{labels,terms:terms.split('／'),solution:solution.split('／')}};
}
