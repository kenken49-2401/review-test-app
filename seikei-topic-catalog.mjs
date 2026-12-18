// Reclassify the published practice bank after combination merging, law review
// and independent-statement splitting. Question objects and IDs do not change.
// Topic assignments refer to the original exam question, or to an individual
// statement when a source question tests several unrelated topics.
const p = 's-center-seikei-';
const sectionId = key => 's-center-theme-' + key + '-choice-practice';
const groups = [
  // [key, name, chapter, insert after, source IDs]
  ['pol-foreign', '外国の政治制度・各国比較', '国内政治・法', 'pol-democracy', `
    2019-main-q17 2018-main-q4 2018-main-q27 2018-follow-q21 2017-main-q4
    2016-follow-q19 2013-main-q36 2012-main-q30 2011-main-q11
    2020-main-q30 2019-follow-q11 2012-follow-q25 2013-follow-q34
  `],
  ['pol-party-history', '日本の政党史・政権交代', '国内政治・法', 'pol-elections', `
    2019-follow-q16 2016-main-q13 2013-follow-q3 2012-follow-q31 2011-main-q15
    2013-follow-q8
  `],
  ['pol-parties', '政党・政治資金・政党制度', '国内政治・法', 'pol-elections', ` `],
  ['pol-participation', '政治参加・世論・利益集団', '国内政治・法', 'pol-elections', `
    2019-follow-q10 2019-follow-q17 2017-main-q20 2017-main-q24 2016-follow-q18
    2015-main-q10 2010-main-q24 2013-main-q10 2014-main-q25 2020-main-q34
  `],
  ['pol-constitutional-principles', '憲法の成立・基本原理・改正', '国内政治・法', 'pol-constitution', `
    2020-main-q11 2019-main-q23 2019-follow-q34 2017-main-q5 2017-main-q23 2016-follow-q6
    2015-follow-q33 2015-follow-q36 2014-main-q24 2012-main-q1 2014-main-q27
    2014-follow-q28
  `],
  ['pol-freedoms', '自由権（精神・人身・経済）', '国内政治・法', 'pol-constitution', `
    2020-follow-q14 2019-main-q20 2017-main-q21 2017-follow-q21 2015-main-q19
    2015-follow-q24 2013-follow-q25 2012-main-q27 2015-follow-q32 2012-follow-q29
  `],
  ['pol-social-equality', '社会権・法の下の平等', '国内政治・法', 'pol-constitution', `
    2020-follow-q12 2018-main-q31 2018-main-q32 2015-main-q4 2015-main-q17
    2015-main-q20 2013-follow-q27 2013-main-q1 2012-follow-q32 2015-main-q22
  `],
  ['pol-new-rights', '新しい人権・外国人・人権保障', '国内政治・法', 'pol-constitution', `
    2020-main-q14 2020-follow-q25 2019-main-q22 2018-follow-q11 2018-follow-q25
    2014-follow-q34 2014-follow-q35 2013-main-q19 2012-follow-q33 2011-main-q23
    2017-follow-q18 2012-main-q29
  `],
  ['pol-administration', '内閣・行政機関・行政改革', '国内政治・法', 'pol-government', `
    2020-follow-q7 2020-follow-q9 2019-follow-q13 2018-main-q30 2018-follow-q4
    2016-follow-q23 2014-main-q2 2013-main-q2 2013-main-q8 2012-follow-q26
    2010-main-q21 2010-main-q22 2012-main-q8 2016-main-q9
  `],
  ['pol-judicial-review', '違憲審査・憲法判例', '国内政治・法', 'pol-law', `
    2020-main-q12 2020-main-q28 2020-follow-q13 2018-main-q34 2017-main-q17
    2014-main-q29 2014-follow-q24
  `],
  ['econ-demand', '需要・供給・価格の決定', '国内経済', 'econ-markets', `
    2020-follow-q29 2019-main-q8 2018-main-q7 2017-main-q33 2016-main-q28
    2016-follow-q32 2015-main-q30 2014-follow-q12 2013-main-q27 2013-follow-q13
    2012-follow-q12 2010-main-q35
  `],
  ['econ-business', '企業・会社法・企業経営', '国内経済', 'econ-markets', `
    2020-main-q23 2019-main-q10 2019-follow-q2 2019-follow-q14 2017-main-q8
    2016-main-q11 2014-main-q22 2014-follow-q23 2012-follow-q21 2010-main-q27
    2016-follow-q16
  `],
  ['econ-consumer', '消費者問題・消費者保護', '国内経済', 'econ-markets', `
    2020-main-q5 2018-follow-q1 2017-main-q9 2016-main-q17 2016-follow-q25
    2013-main-q26 2012-follow-q16 2010-main-q30 2019-follow-q31
  `],
  ['econ-employment', '雇用・賃金・労働法', '国内経済', 'econ-labor', `
    2020-main-q6 2020-main-q7 2019-main-q16 2019-follow-q4 2019-follow-q5
    2019-follow-q9 2018-follow-q10 2018-follow-q26 2017-follow-q25 2017-follow-q26
    2016-main-q23 2016-follow-q12 2015-main-q14 2015-main-q15 2015-follow-q17
    2014-main-q9 2014-main-q16 2014-follow-q18 2013-main-q11 2013-follow-q7
    2013-follow-q18 2013-follow-q26 2012-main-q13 2012-main-q15
    2012-follow-q36 2011-main-q3 2010-main-q23 2010-main-q31 2017-follow-q8
  `],
  ['world-exchange', '外国為替・国際通貨制度', '国際経済', 'world-trade', `
    2020-main-q21 2020-follow-q32 2019-main-q15 2019-follow-q22 2018-main-q12
    2017-follow-q33 2016-main-q3 2014-follow-q9 2013-follow-q19
    2012-main-q11 2012-main-q18 2012-follow-q2
  `],
  ['world-balance', '国際収支・貿易収支', '国際経済', 'world-trade', `
    2020-follow-q17 2015-main-q25 2015-follow-q5 2014-main-q6 2012-main-q20
    2012-follow-q3 2011-main-q4
  `],
];
const overrides = {
  'pol-foreign': '2014-follow-q32-tf-3 2014-follow-q32-tf-4 2012-main-q37-tf-2 2012-main-q37-tf-3 2012-main-q37-tf-4 2012-main-q38-tf-1 2012-main-q38-tf-3 2012-main-q38-tf-4',
  'pol-party-history': '2011-main-q13-tf-2 2011-main-q13-tf-4 2014-main-q28-tf-2 2014-main-q28-tf-4 2012-main-q38-tf-2 2018-main-q18-tf-3 2017-main-q24-tf-4',
  'pol-parties': '2014-follow-q32-tf-2 2011-main-q13-tf-1 2011-main-q13-tf-3 2019-main-q26-tf-3 2019-main-q26-tf-4 2016-follow-q22-tf-1 2016-follow-q22-tf-3 2014-follow-q33-tf-4 2011-main-q9-tf-1 2011-main-q9-tf-3',
};
const names = {
  'pol-democracy':'民主政治・国家・政治思想',
  'pol-constitution':'基本的人権の分類・総合',
  'pol-elections':'選挙制度・選挙運動',
  'pol-government':'国会・議決と統治のしくみ',
  'pol-law':'裁判所・司法参加・刑事手続',
  'econ-markets':'市場の失敗・寡占・経済循環',
  'econ-labor':'社会保障・福祉・格差',
  'world-trade':'貿易・比較優位と通商政策',
};
const sourceTopics=new Map(), questionTopics=new Map();
const words=s=>s.trim().split(/\s+/).filter(Boolean);
for(const [key,,,,ids] of groups) for(const id of words(ids)){
  if(sourceTopics.has(p+id)) throw new Error('Duplicate source topic '+id);
  sourceTopics.set(p+id,key);
}
for(const [key,ids] of Object.entries(overrides)) for(const id of words(ids)){
  if(questionTopics.has(p+id)) throw new Error('Duplicate statement topic '+id);
  questionTopics.set(p+id,key);
}
export function refineSeikeiTopics(sections){
  // Partial/mock banks with nonstandard section IDs should stay usable.
  if(!sections.some(s=>s.id===sectionId('pol-democracy'))) return sections;
  const result=[], targets=new Map(groups.map(([key,title,chapter])=>[key,{id:sectionId(key),title,chapter,collection:'センター試験 テーマ別・選択肢別',questions:[]}]));
  for(const s of sections){
    const key=s.id.replace(/^s-center-theme-/,'').replace(/-choice-practice$/,'');
    const remaining=[];
    for(const q of s.questions){
      const topic=questionTopics.get(q.id)??sourceTopics.get(q.choicePractice?.id);
      if(topic) targets.get(topic).questions.push(q);
      else remaining.push(q);
    }
    if(remaining.length) result.push({...s,title:names[key]??s.title,questions:remaining});
    for(const [sub,,,anchor] of groups) if(anchor===key) result.push(targets.get(sub));
  }
  // Even if a partial data load lacks an anchor, never drop moved questions.
  for(const target of targets.values()) if(!result.includes(target)) result.push(target);
  return result.filter(s=>s.questions.length);
}
