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
// Postwar durable goods: https://energy-kyoiku.meti.go.jp/assets/73/et_energy_p06-09.pdf#page=2
// Business cycle dates: https://www.esri.cao.go.jp/jp/stat/di/hiduke.html
// Three public corporations: https://www5.cao.go.jp/keizai3/keizaiwp/wp-je88/wp-je88-00403.html
// Special procurement: https://www.mof.go.jp/pri/publication/policy_history/series/s27-48/11_02.pdf#page=17
// Oil crisis and stagflation: https://www5.cao.go.jp/j-j/wp/wp-je22/h01-02.html
const homeGoods='カラーテレビ（Color television）・クーラー（Cooler）・自動車（Car）は3C（新・三種の神器）。所得の増加と大量生産を背景に、家庭にカラーテレビや冷房が広がり、マイカーでの外出も身近になった1960年代後半の暮らしを象徴する耐久消費財だ。先に1950年代から普及した白黒テレビ・洗濯機・冷蔵庫は「三種の神器」と区別する。';
const growth='戦後の主な景気拡大を順に並べると、神武景気（1950年代半ば）→岩戸景気（1950年代末〜1960年代初め）→オリンピック景気（1960年代前半）→いざなぎ景気（1965〜70年）。高度成長の後半で、昭和の長い好況を指すのはいざなぎ景気。';
const privatization='この「三公社」は、日本電信電話公社（電電公社）・日本専売公社・日本国有鉄道（国鉄）。電電・専売は1985年にNTT・JT、国鉄は1987年にJR各社などへ移行した。';
const recovery='ドッジ・ラインは均衡予算などでインフレを抑える引締め。日本で米軍の物資調達が増え、復興を後押ししたのは、1950年に始まった朝鮮戦争を背景とする「朝鮮特需」で、国内の財政支出拡大とは別。';
const growthPlan='1960年に池田内閣が打ち出し、公共投資などで成長を後押ししたのは「国民所得倍増計画」。ドッジ・ラインは1949年のインフレ抑制・財政引締めで、政策の狙いが異なる。';
const oil='原油急騰をきっかけとする出来事は「第一次石油危機」。急激な値上がり自体は「狂乱物価」、景気の停滞と物価上昇が同時に起きる状態は「スタグフレーション」という。';
const bank={
  's-center-seikei-2018-main-q14-tf-2':[/三種の神器/u,homeGoods],
  's-center-seikei-2018-main-q14-tf-1':[/神武景気/u,growth],
  's-workbook-261204-theme-42-q6':[/いざなぎ景気/u,growth],
  's-center-seikei-2015-follow-q22-tf-1':[/三公社/u,privatization],
  's-center-seikei-2017-follow-q32-tf-1':[/三公社/u,privatization],
  's-workbook-261204-theme-42-q4':[/特需景気/u,recovery],
  's-center-seikei-2015-follow-q22-tf-3':[/所得倍増計画|ドッジ・ライン/u,growthPlan],
  's-workbook-261204-theme-41-q11':[/不況の下で物価/u,oil],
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
