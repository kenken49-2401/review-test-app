// Curated by displayed topic and stable ID; this is feedback, not a grading key.
// CPI: https://www.stat.go.jp/data/cpi/index.html
// CGPI and SPPI: https://www.boj.or.jp/statistics/outline/exp/pi/faqprice06.htm
// Nominal/real and GDP deflator: https://www5.cao.go.jp/keizai3/2025/0210nk/n25_1_2.html
// GDP, GNI and GNP: https://www.esri.cao.go.jp/jp/sna/otoiawase/faq/qa14.html
const cpi='企業間で取引されるモノの価格を追うのは、企業物価指数（CGPI、旧・卸売物価指数）。たとえば製粉会社がパン屋に売る小麦粉は企業物価指数、家計が店で買うパンは消費者物価指数（CPI）の対象。企業間の取引でも、広告や輸送などのサービス価格は企業向けサービス価格指数で捉える。';
const real='その年の価格で金額を測るのが名目GDP、価格の変化を除いて生産量の変化を測るのが実質GDP。生産量が同じで価格だけが上がるなら、名目GDPは増えるが実質GDPは増えない。';
const deflator='GDPデフレーターは国内で生み出した付加価値の価格の動き。家計が買うモノ・サービスに絞る消費者物価指数（CPI）とは、何を測るかが違う。輸入品の値上がりは家計が買う品物ならCPIに反映されるが、輸入品そのものの価格はGDPデフレーターに直接は含まれない。';
const domestic='国内総生産（GDP）は「国内で生産した付加価値」、国民総所得（GNI、旧来のGNPに対応）は「居住者が受け取る所得」に注目する。GDPに海外からの所得の純受取を足すとGNIになる。「国民」は国籍ではなく居住者で考える。';
const gross='総と純を分けるのは固定資本減耗。国民総生産（GNP）から設備の摩耗などの固定資本減耗を引いたのが国民純生産（NNP）。国民総所得（GNI）から引いた場合は国民純所得（NNI）と呼ぶ。';
const bank={
  's-center-seikei-2012-follow-q19-tf-2':[/消費者物価指数/u,cpi],
  's-center-seikei-2017-follow-q27-tf-4':[/実質GDP/u,real],
  's-class-261204-seikei-japanese-economy-q3':[/実質GDP/u,real],
  's-kyotsu-cp-CP0267':[/実質GDP/u,real],
  's-kyotsu-cp-CP0268':[/GDPデフレーター/u,deflator],
  's-kyotsu-cp-CP0271':[/GDPデフレーター/u,deflator],
  's-photoquiz-261207-8279-q7':[/実質GDP/u,deflator],
  's-kyotsu-cp-CP0263':[/国民総所得/u,domestic],
  's-workbook-261204-theme-40-q8':[/海外からの純所得/u,domestic],
  's-center-seikei-2012-follow-q20-tf-2':[/国民純生産/u,gross],
};
export function indexContrast(q) {
  if(!q||!Object.hasOwn(bank,q.id))return '';
  const [topic,text]=bank[q.id];
  return topic.test(q.prompt??'')?text:'';
}
