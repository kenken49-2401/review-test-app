import {renderKanbunPrompt} from './kanbun-prompt.mjs';
import {applyVerifiedEditorialAlternates,applyVerifiedWorkbookTranscription,applyVerifiedBookletExplanations,isVerifiedObsoleteBooklet,upgradePendingEditorialPicks} from './seikei-verified-editorial.mjs?v=4';
import {statementKey,principleFor,appendPrinciple} from './seikei-principles.mjs?v=4';
import {seikeiTextbookReview} from './seikei-textbook-pages.mjs?v=2';
import {mergePractice,practiceCount,importanceSources,importanceLabel} from './seikei-importance.mjs?v=6';
import {refineSeikeiTopics,rehomePublicPrinciples,publicPrinciplesCollection} from './seikei-topic-catalog.mjs?v=6';
import {publicReferenceNavigation,publicReferenceCollection,publicWorkbookReview} from './public-reference-book.mjs?v=1';
import {splitIndependentStatements} from './seikei-independent-statements.mjs?v=5';
import {applyLawReview} from './seikei-law-review.mjs?v=3';
import {renderChoiceMaterial,seikeiChoiceLabel} from './seikei-material-tables.mjs?v=7';
import {combinationStats,matchingForm,slotMatches} from './seikei-combinations.mjs?v=3';
import {choiceDisplayOrder} from './choice-display-order.mjs?v=1';
import {prepareChoiceSections,choosePractice,readableSeikeiText,seikeiFeedback,seikeiExamYear,withSeikeiYear,seikeiDisplayedQuestion} from './seikei-choice.mjs?v=10';
import { saveRound, saveRoundIfMissing, listRounds, readRound } from './round-archive.mjs?v=2';
import { syncRounds } from './round-sync.mjs?v=1';
import { civicsNotes } from './civics-notes.mjs?v=1';
import { chemistryNotes } from './chemistry-notes.mjs?v=2';
import { affixSets } from './affixes.mjs?v=1';
import { schoolChemistry } from './school-chemistry.mjs?v=1';
import { integralTitle, integralSection, formula, solutionPanel, mathKeys, readRun, saveRun } from './integrals.mjs?v=2';
let integrals;
import { vocabularyTests } from './vocabulary-tests.mjs?v=2';
import { dayKey, addDay, summarizeDays } from './daily.mjs?v=1';
import { prepareInorganic, drawInorganic } from './inorganic.mjs?v=hydrogen2';
import { structureEditor, equivalent, solution } from './structure.mjs?v=1';
import chemistryLevels from './chemistry-levels.mjs?v=5';
import structureSets from './structure-sets.mjs?v=2';
import { cachedHistory, cacheHistory, dropOfflineCache, baselineForAnswer, combinedHistory, currentDevice, saveSyncSettings,
  syncHistory, syncSettings } from './github-sync.mjs?v=8';

import { forgetSyncConnection, rememberSyncConnection, restoreSyncConnection,
  revokeSyncEpoch, syncEpoch, syncEpochKey } from './sync-device-vault.mjs?v=1';

import { englishExplanation } from './english-explanation.mjs?v=2';

let seikeiPrinciples=null;
function roundPrinciple(q,index){
  const saved=session?.principleSnapshots?.get(index);
  if(!saved)return principleFor(seikeiPrinciples,q);
  return saved.id===q.id&&saved.key===statementKey(q)?saved.text:null;
}

const app = document.querySelector('#app');
const quizTimer = document.querySelector('#quiz-timer');
const quizTimerBar = document.querySelector('.quiz-timer-bar');
const storageKey = 'review-test-app:history:v1';
const filters = [
  ['all', 'すべての問題'],
  ['missed', '前回不正解'],
  ['review', '前回不正解・要復習'],
  ['ever-missed', '一度でも不正解'],
  ['low', '正答率が低い'],
  ['unseen', '未回答のみ'],
];
const instructions = {
  'true-false': '記述が正しいか誤りかを選んでください。',
  'english-delete': '英文から取り除く必要がある語を選んでください。',
  'english-error': '英文で訂正が必要な語句を選んでください。',
  'english-order': '空欄に入る、文法と文脈に合う語順を選んでください。',
  'booklet-mark': '出題当時の制度や資料に基づき、該当する解答番号の選択肢を選んでください。',
  pair: '2つの語句の意味が近いか、反対かを選んでください。',
  boolean: '文の内容が正しければ Yes、誤っていれば No を選んでください。',
  multiple: '空欄に最も適した語句を選んでください。',
  meaning: '太字の語句に最も近い意味を選んでください。',
  matching: '語句に対応する意味を選んでください。',
  body: 'この体の部位を表す英単語を選んでください。',
  stress: '最も強く発音する音節を選んでください。',
};
let sections = [];
let banksStatus = 'loading';
let toshinUnavailable = false;
const subjectBanks = [
  { id: 'english', title: '英語', collection: '鉄壁', url: './questions.json?v=10', supplementaryUrl: './english-keio-2025-vocab.json?v=7' },
  {
    id: 'chemistry', title: '化学', collection: 'センター試験', url: './chemistry.json?v=36',
    supplementaryUrl: './chemistry-toshin.json?v=2',
    collectionAliases: { '確認テスト': '復習テスト', '月例テスト': '復習テスト' },
  },
  { id: 'physics', title: '物理', collection: 'センター試験', url: './physics.json?v=5' },
  { id: 'mathematics', title: '数学', collection: '共通テスト', url: './mathematics.json?v=9' },
  {
    id: 'politics-economics', title: '政治・経済', collection: 'センター試験',
    url: './politics-economics.json?v=31', supplementaryUrl: './politics-economics-applied.json?v=3',
    choicePracticeUrl: './politics-economics-choice-practice.json?v=1',
  },
  { id: 'public-studies', title: '公共', collection: 'センター試験 現代社会から選定', url: './public-studies.json?v=26' },
  { id: 'kanbun', title: '国語・漢文', collection: '漢文・古典原文の短文練習', url: './kanbun.json?v=2', supplementaryUrl: './kanbun-photo-practice.json?v=1', optional: true },
];
const sectionsBySubject = new Map();
// Archived collections keep their questions, IDs and history, but cannot
// start a new round. Removing this entry restores the existing collection.
const archivedCollections = { kanbun: new Set(['漢文・古典原文の短文練習']), english: new Set(['鉄壁 確認テスト', '英語授業演習']) };
const archivedSectionsBySubject = new Map();
const archivedQuestionIds = new Set();
const originalSeikeiChoiceById = new Map();
const unmergedSeikeiChoiceById = new Map();
const themeSectionsBySubject = new Map();
let publicWorkbookRefIds = new Map();
const sectionGroupStates = new Map();
const chemistryTopics = [
  ['theory', '理論'],
  ['inorganic', '無機'],
  ['organic', '有機'],
  ['lab', '実験・その他'],
];
// Explicit navigation order. Unlisted collections follow in their original order.
const civicsCollections = ['教科書', '教科書・共通テスト型演習', '集中講義　一問一答',
  '共通テスト対策・一問一答（自作）', 'センター試験', 'センター試験 現代社会から選定', 'センター試験 テーマ別', 'センター試験 テーマ別・選択肢別', '赤×復習'];
const collectionOrder = {
  english: ['鉄壁', '鉄壁 確認テスト', '難単語の品詞判定', '授業プリント', '東大英語 第4問A（原題）', '東大英語 第4問A（類題）', '入試英単語・熟語', '入試語彙問題（原題）'],
  chemistry: ['学校の化学', '暗記・想起マスターリスト', '東進 一問一答', '復習テスト', '東大本番レベル模試（再構成）', '構造決定', 'センター試験', '東大化学', '東工大・東京科学大 化学', '赤×復習'],
  mathematics: [integralTitle, '共通テスト 数学Ⅰ・A', '共通テスト 数学Ⅱ・B・C', '共通テスト 数学Ⅰ',
    '共通テスト 数学Ⅱ・B', '共通テスト 数学Ⅱ', '共通テスト 旧数学Ⅰ・A',
    '共通テスト 旧数学Ⅱ・B', '共通テスト 旧数学Ⅰ', '共通テスト 旧数学Ⅱ'],
  'politics-economics': civicsCollections,
  'public-studies': [publicPrinciplesCollection,publicReferenceCollection,...civicsCollections],
};
const appliedTextbookOrder = ['local', 'parliament', 'procedure', 'elections', 'rights', 'democracy',
  'externalities', 'finance', 'economics', 'welfare', 'gdp', 'japan-economy', 'consumer',
  'diplomacy', 'international', 'bop', 'climate'];
const booklets = new Map();
let activeSubject = 'english';
const titlesByQuestion = new Map();
let history = {};
let localHistory = {};
let remoteHistory = null;
let device = null;
let syncMessage = '';
let syncRequested = false;
let syncing = null;
let explanations = {};
let storageFailed = false;
let session = null;
let quizTimerInterval = null;
// null is the default: every section in the current subject.
let practiceScope = null;
const practiceTreeStates = new Map();
let filter = 'all';
let threshold = 80;
let chemistryLevel = 0;
const levelNames = ['すべて', '★1 センター・共通テスト', '★2 東大二次 基本〜標準', '★3 発展・難問'];

function levelText(question) {
  if(question.importance)return '重要度 '+question.importance+'　';
  return question.difficulty ? '★' + question.difficulty + '　' : '';
}

function chemistryBadge(question) {
  const badge = el('span', '★' + question.difficulty, 'difficulty');
  badge.title = levelNames[question.difficulty];
  badge.setAttribute('aria-label', badge.title);
  return badge;
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function panel(...children) {
  const result = el('div', null, 'panel stack');
  result.append(...children);
  return result;
}

function heading(title, description) {
  const titleBlock = el('div');
  titleBlock.append(el('h1', title));
  if (description) titleBlock.append(el('p', description, 'subtitle'));
  return titleBlock;
}

function button(label, action, style = 'primary') {
  const result = el('button', label, style);
  result.type = 'button';
  result.addEventListener('click', action);
  return result;
}

function select(label, choices, value) {
  const wrapper = el('label', label);
  const field = el('select');
  function option([id, name]) {
    const option = el('option', name);
    option.value = id;
    return option;
  }
  for (const choice of choices) {
    if (Array.isArray(choice[1])) {
      const group = el('optgroup');
      group.label = choice[0];
      group.append(...choice[1].map(option));
      field.append(group);
    } else {
      field.append(option(choice));
    }
  }
  field.value = value;
  wrapper.append(field);
  return [wrapper, field];
}

function currentThemeSections() {
  const all = themeSectionsBySubject.get(activeSubject) ?? [];
  // Archive the old theme index only: the annual question bank, its IDs and
  // saved history remain unchanged. The new per-choice theme bank stays visible.
  return activeSubject === 'politics-economics'
    ? all.filter(section => section.collection !== 'センター試験 テーマ別')
    : all;
}

function sectionGroups(includeThemes = false) {
  const bank = subjectBanks.find(bank => bank.id === activeSubject);
  const groups = new Map((collectionOrder[bank.id] ?? [bank.collection]).map(name => [name, []]));
  const visibleSections = includeThemes ? [...currentThemeSections(), ...sections] : sections;
  for (const section of visibleSections) {
    const source = section.collection;
    const collection = source === '12月4日 原文の問題' ? '集中講義　一問一答'
      : centerExamSubgroup(source) ? 'センター試験'
      : bank.collectionAliases?.[source] ?? source ?? bank.collection;
    if (!groups.has(collection)) groups.set(collection, []);
    groups.get(collection).push(section);
  }
  return [...groups].filter(([, items]) => items.length > 0)
    .map(([name, items]) => [name, orderedCollection(name, items)]);
}

function rank(value, order) {
  const index = order.indexOf(value);
  return index < 0 ? order.length : index;
}

function orderedCollection(name, items) {
  // The textbook banks are already in verified printed-page order. Do not
  // compare section numbers across chapters: each part starts again at 1.
  if (name === '教科書') return items;
  if (name === '教科書・共通テスト型演習') {
    return [...items].sort((a, b) => rank(a.id.split('-').at(-1), appliedTextbookOrder)
      - rank(b.id.split('-').at(-1), appliedTextbookOrder));
  }
  if (name === '復習テスト') {
    const lesson = ({ id }) => {
      const [, month, part] = id.match(/-(\d{2})-(\d{2})$/) ?? [];
      if (month) return Number(month) * 100 + Number(part);
      const [, term, week] = id.match(/-summer-([ab])(\d+)$/) ?? [];
      return term ? 800 + (term === 'b' ? 10 : 0) + Number(week) : -1;
    };
    return [...items].sort((a, b) => lesson(b) - lesson(a));
  }
  if (items.every(({ title }) => /^\d{4}年度/.test(title))) {
    return [...items].sort((a, b) => Number(b.title.slice(0, 4)) - Number(a.title.slice(0, 4)));
  }
  return items;
}

function orderedCatalogSections(items) {
  return sectionsByChapter(items).flatMap(([, subset]) => subset);
}

function sectionScopeOptions(groups) {
  return groups.map(([name, items]) => [name, orderedCatalogSections(items).map(section => [section.id, section.title])]);
}

function readHistory() {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  return saved && typeof saved === 'object' ? saved : {};
}

function count(question) {
  return practiceCount(question,history) ?? { attempts: 0, correct: 0, lastCorrect: null };
}

function updateHistory(local) {
  localHistory = local;
  history = combinedHistory(local, remoteHistory, device);
}

function showSyncStatus(message) {
  syncMessage = message;
  const status = app.querySelector('#sync-status');
  if (status) status.textContent = message;
}

let syncTimer;
let lastPulledAt = 0;
const refreshSyncedView = () => {
  if (location.hash !== '#quiz' && !location.hash.startsWith('#round/') && !isAnkiPage(location.hash)) route(false);
};
function queueSync(delay = 800) {
  if (!syncSettings() || storageFailed) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncTimer = null; void requestSync(); }, delay);
}
function pullVisibleHistory() {
  if (document.visibilityState !== 'visible' || Date.now() - lastPulledAt < 15000 || !syncSettings()) return;
  const before = remoteHistory;
  void requestSync().then(success => {
    if (success && JSON.stringify(before) !== JSON.stringify(remoteHistory)) refreshSyncedView();
  });
}
function requestSync() {
  const settings = syncSettings();
  if (!settings || !device || storageFailed) return Promise.resolve(false);
  clearTimeout(syncTimer);
  syncTimer = null;
  syncRequested = true;
  if (syncing) return syncing;
  syncing = (async () => {
    try {
      while (syncRequested) {
        syncRequested = false;
        showSyncStatus('GitHubと同期中…');
        const received = await syncHistory(settings, device, readHistory, () => {
          const current = syncSettings();
          return current?.token === settings.token && current?.recoveryKey === settings.recoveryKey;
        });
        const active = syncSettings();
        if (!active || active.token !== settings.token || active.recoveryKey !== settings.recoveryKey) return false;
        remoteHistory = received;
        lastPulledAt = Date.now();
        cacheHistory(received); // Optional offline cache must never block applying the received scores.
        // A background pull with no remote changes must not reset scroll or filters.
        updateHistory(readHistory());
      }
      showSyncStatus('GitHubに同期しました。');
      void requestRoundSync();
      return true;
    } catch (error) {
      showSyncStatus(error.message + ' この端末の成績は保存済みです。');
      return false;
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}

function accuracy({ correct, attempts }) {
  return attempts ? Math.round(correct / attempts * 100) : null;
}

function rate(stats) {
  const percent = accuracy(stats);
  return percent === null ? '未回答' : percent + '%';
}

function aggregate(questions) {
  const total = questions.reduce((total, question) => {
    const stats = count(question);
    total.correct += Number(stats.correct > 0);
    total.answered += Number(stats.attempts > 0);
    return total;
  }, { correct: 0, answered: 0 });
  return { ...total, percent: accuracy({ correct: total.correct, attempts: questions.length }) ?? 0 };
}

function record(question, correct, ms) {
  let local = localHistory;
  if (!storageFailed) {
    try {
      local = readHistory();
    } catch {
      storageFailed = true;
    }
  }
  const previous = baselineForAnswer(local, remoteHistory, device, question.id);
  const now = new Date();
  const days = { ...previous?.days };
  addDay(days, dayKey(now), [1, Number(correct), ms]);
  local[question.id] = {
    ...previous,
    days,
    attempts: (previous?.attempts ?? 0) + 1,
    correct: (previous?.correct ?? 0) + Number(correct),
    lastCorrect: correct,
    lastAt: now.getTime(),
  };
  saveHistory(local);
  queueSync();
}

function saveHistory(local) {
  updateHistory(local);
  if (storageFailed) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(local));
  } catch (error) {
    if (error?.name === 'QuotaExceededError') {
      try {
        dropOfflineCache(); // Derived from GitHub. Never evict local answer records.
        localStorage.setItem(storageKey, JSON.stringify(local));
        return;
      } catch {}
    }
    storageFailed = true;
  }
}

function reviewButton(question, refreshProgress) {
  const toggle = button('要復習', () => {
    let local = localHistory;
    if (!storageFailed) {
      try {
        local = readHistory();
      } catch {
        storageFailed = true;
      }
    }
    const recordId = local[question.id]?.attempts ? question.id : (question.historyAliases??[]).find(id=>local[id]?.attempts)??question.id;
    const entry = local[recordId] ?? localHistory[recordId];
    if (!entry && !count(question).attempts) return;
    local[recordId] = {
      ...(entry ?? {attempts:0,correct:0,lastAt:0}),
      review: { marked: !count(question).review?.marked, at: Date.now() },
    };
    saveHistory(local);
    refresh();
    refreshProgress();
    document.querySelector('#storage-warning').hidden = !storageFailed;
    void requestSync();
  }, 'secondary review-toggle');
  function refresh() {
    toggle.setAttribute('aria-pressed', String(Boolean(count(question).review?.marked)));
  }
  refresh();
  return toggle;
}

function filteredQuestions(questions) {
  return questions.filter(question => {
    const stats = count(question);
    switch (filter) {
      case 'missed': return stats.lastCorrect === false;
      case 'review': return stats.lastCorrect === false || !!stats.review?.marked;
      case 'ever-missed': return stats.attempts > stats.correct;
      case 'low': return stats.attempts > 0 && stats.correct * 100 < threshold * stats.attempts;
      case 'unseen': return stats.attempts === 0;
      default: return true;
    }
  });
}

function subjectPicker() {
  const [label, field] = select('教科', subjectBanks.filter(bank => !bank.optional || sectionsBySubject.has(bank.id)).map(bank => [bank.id, bank.title]), activeSubject);
  label.classList.add('subject-picker');
  field.id = 'subject-select';
  field.addEventListener('change', () => {
    activeSubject = field.value;
    sections = sectionsBySubject.get(activeSubject);
    practiceScope = null;
    chemistryLevel = 0;
    route(false);
    document.querySelector('#subject-select').focus();
  });
  return label;
}

function render(content, moveFocus = false) {
  const warning = el('p', '成績を保存できません。この画面を閉じると今回の成績は消えます。', 'warning');
  warning.id = 'storage-warning';
  warning.hidden = !storageFailed;
  app.replaceChildren(warning, content);
  updateQuizTimer();
  if (moveFocus) app.focus();
}

function progressBar(value, maximum, label) {
  const bar = el('progress');
  bar.max = maximum;
  bar.value = value;
  bar.setAttribute('aria-label', label);
  return bar;
}

function quizProgress() {
  const { questions, outcomes } = session;
  const view = el('div', null, 'quiz-progress');
  const bar = el('div', null, 'quiz-track');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', '練習の進捗');
  bar.setAttribute('aria-valuemax', questions.length);
  const legend = el('div', null, 'quiz-legend');
  legend.setAttribute('aria-hidden', 'true');
  view.append(bar, legend);

  function refresh() {
    const totals = { correct: 0, wrong: 0, review: 0 };
    outcomes.forEach((correct, index) => {
      const state = !correct ? 'wrong'
        : count(questions[index]).review?.marked ? 'review' : 'correct';
      totals[state]++;
    });
    const pending = questions.length - outcomes.size;
    const segments = Object.entries({ ...totals, pending }).filter(([, size]) => size > 0);
    bar.replaceChildren(...segments.map(([state, size]) => {
      const part = el('span', null, state);
      part.style.flexGrow = size;
      return part;
    }));
    const labels = [
      ['correct', '正解 ' + totals.correct],
      ['wrong', '不正解 ' + totals.wrong],
      ['review', '要復習 ' + totals.review],
    ];
    legend.replaceChildren(...labels.map(([state, label]) => el('span', label, state)));
    bar.setAttribute('aria-valuenow', outcomes.size);
    bar.setAttribute('aria-valuetext', labels.map(([, label]) => label + '問').join('、')
      + '、未回答 ' + (questions.length - outcomes.size) + '問');
  }
  refresh();
  return { view, refresh };
}

function studyOverview(questions) {
  const total = aggregate(questions);
  const overview = el('section', null, 'panel overview');
  overview.setAttribute('aria-label', '学習状況');
  const metrics = el('div', null, 'metrics');
  for (const [label, value] of [
    ['問題数', questions.length + '問'],
    ['回答済み', total.answered + '問'],
    ['全体の正答率', total.percent + '%'],
  ]) {
    const metric = el('div', null, 'metric');
    metric.append(el('span', label), el('strong', value));
    metrics.append(metric);
  }
  overview.append(metrics, progressBar(total.answered, questions.length, '全問題の回答状況'));
  return overview;
}

function catalogProgress(questions, title) {
  const unique = [...new Map(questions.map(question => [question.id, question])).values()];
  const { correct } = aggregate(unique);
  const result = el('small', null, 'catalog-progress');
  const bar = progressBar(correct, Math.max(unique.length, 1), title + ' の正解済み問題数');
  if (!unique.length) bar.hidden = true;
  result.append('正解済み ' + correct + ' / ' + unique.length + ' 問', bar);
  return result;
}

function printedSectionNumbers(items) {
  return [...new Set(items.map(section => section.printedSectionNumber).filter(Boolean))];
}

function sectionNumbersLabel(numbers) {
  return el('small', numbers.join('・'), 'printed-section-numbers');
}

function sectionGroup(title, items, key, defaultOpen, className, showSectionNumbers = false) {
  const group = el('details', null, className + ' catalog-group');
  group.open = sectionGroupStates.get(key) ?? defaultOpen;
  group.addEventListener('toggle', () => sectionGroupStates.set(key, group.open));
  const summary = el('summary', title);
  const numbers = showSectionNumbers ? printedSectionNumbers(items) : [];
  if (numbers.length) summary.append(sectionNumbersLabel(numbers));
  summary.append(catalogProgress(items.flatMap(section => section.questions), title));
  group.append(summary);
  return group;
}

function sectionList(items) {
  const list = el('ul', null, 'section-list');
  for (const section of items) {
    const item = el('li');
    const link = button(null, () => openSection(section), 'section-link');
    const title = el('span', null, 'section-title');
    title.append(el('strong', section.title));
    link.append(title, catalogProgress(section.questions, section.title));
    item.append(link);
    list.append(item);
  }
  return list;
}

function sectionSubgroup(title, items, key, defaultOpen) {
  const group = sectionGroup(title, items, key, defaultOpen, 'section-topic', true);
  group.append(sectionList(items));
  return group;
}

function centerExamSubgroup(collection) {
  return collection === 'センター試験 本試験' ? '本試験'
    : collection === 'センター試験 追・再試験' ? '追・再試験' : null;
}

function sectionsByChapter(items) {
  const chapters = new Map();
  for (const section of items) {
    const chapter = centerExamSubgroup(section.collection) ?? section.chapter ?? section.scopeChapter ?? null;
    if (!chapters.has(chapter)) chapters.set(chapter, []);
    chapters.get(chapter).push(section);
  }
  const order = ['本試験', '追・再試験'];
  return [...chapters].sort(([a], [b]) => rank(a, order) - rank(b, order));
}

function chapterGroups(items, collectionKey) {
  const chapters = sectionsByChapter(items);
  return chapters.map(([title, items]) => title
    ? sectionSubgroup(title, items, collectionKey + ':' + title, chapters.length === 1)
    : sectionList(items));
}

function sectionsByChemistryTopic(items) {
  if (items.every(section => section.chapter)) {
    return sectionsByChapter(items).map(([chapter, subset]) => [chapter, chapter, subset]);
  }
  return chemistryTopics.map(([topic, title]) => {
    const matching = items.flatMap(section => {
      const questions = section.questions.filter(question => (question.topic ?? section.topic ?? 'lab') === topic);
      if (!questions.length) return [];
      if (questions.length === section.questions.length) return [section];
      return [{ ...section, title: section.title + '・' + title, questions }];
    });
    return [topic, title, matching];
  }).filter(([, , matching]) => matching.length > 0);
}

function chemistryTopicGroups(items, collectionKey) {
  const groups = sectionsByChemistryTopic(items);
  return groups.map(([topic, title, matching]) =>
    sectionSubgroup(title, matching, collectionKey + ':' + topic, groups.length === 1));
}

function practiceScopeTree(groups, onChange) {
  const tree = el('details', null, 'practice-scope');
  const summary = el('summary');
  const selection = el('span', null, 'muted');
  summary.append(el('strong', '範囲'), selection);
  tree.append(summary);
  const list = el('ul', null, 'scope-list');
  const leaves = new Map();
  const controls = [];
  let selected = new Set(practiceScope ?? []);
  let all = practiceScope === null;
  let questionPool = [];
  let title = '全セクション';
  function checkbox(label, keys) {
    const wrapper = el('label', null, 'scope-choice');
    const box = el('input');
    box.type = 'checkbox';
    box.addEventListener('change', () => {
      for (const key of keys) {
        if (box.checked) selected.add(key);
        else selected.delete(key);
      }
      refresh();
      onChange();
    });
    wrapper.append(box, el('span', label));
    controls.push({ box, keys });
    return wrapper;
  }
  function leaf(section, path) {
    const key = JSON.stringify([...path, section.id]);
    leaves.set(key, section);
    const row = el('li');
    const label = checkbox(section.title, [key]);
    label.append(catalogProgress(section.questions, section.title));
    row.append(label);
    return { row, keys: [key] };
  }
  function group(label, nodes, path) {
    const key = JSON.stringify([activeSubject, ...path]);
    const keys = nodes.flatMap(node => node.keys);
    const row = el('li', null, 'scope-group');
    const head = el('div', null, 'scope-head');
    const children = el('ul', null, 'scope-list');
    children.id = 'practice-group-' + controls.length;
    const toggle = button(null, () => setOpen(children.hidden), 'scope-chevron');
    toggle.setAttribute('aria-controls', children.id);
    function setOpen(open) {
      children.hidden = !open;
      toggle.textContent = open ? '▾' : '▸';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', label + (open ? 'を折りたたむ' : 'を展開'));
      practiceTreeStates.set(key, open);
    }
    setOpen(practiceTreeStates.get(key) ?? false);
    const sections = keys.map(key => leaves.get(key));
    const choice = checkbox(label, keys);
    if (path.length > 1) {
      const numbers = printedSectionNumbers(sections);
      if (numbers.length) choice.append(sectionNumbersLabel(numbers));
    }
    choice.append(catalogProgress(sections.flatMap(section => section.questions), label));
    head.append(toggle, choice);
    children.append(...nodes.map(node => node.row));
    row.append(head, children);
    return { row, keys };
  }
  for (const [name, items] of groups) {
    const branches = activeSubject === 'chemistry'
      ? sectionsByChemistryTopic(items).map(([topic, label, subset]) => [topic, label, subset])
      : sectionsByChapter(items).map(([chapter, subset]) => [chapter, chapter, subset]);
    const rows = branches.flatMap(([id, label, subset]) => {
      const path = [name, id ?? null];
      const nodes = subset.map(section => leaf(section, path));
      return label ? [group(label, nodes, path)] : nodes;
    });
    if (rows.length) list.append(group(name, rows, [name]).row);
  }
  function refresh() {
    all = selected.size === leaves.size;
    practiceScope = all ? null : new Set(selected);
    for (const { box, keys } of controls) {
      const n = keys.filter(key => selected.has(key)).length;
      box.checked = n === keys.length;
      box.indeterminate = n > 0 && n < keys.length;
    }
    const picked = [...leaves].filter(([key]) => selected.has(key)).map(([, section]) => section);
    const included = new Map();
    for (const section of (all ? sections : picked)) {
      for (const question of section.questions) included.set(question.id, question);
    }
    questionPool = [...included.values()];
    title = all ? '全セクション' : picked.length === 1 ? picked[0].title : picked.length + 'セクション';
    selection.textContent = all ? title : !picked.length ? '未選択'
      : picked.length === 1 ? title : title + '（' + picked[0].title + ' ほか）';
  }
  const actions = el('div', null, 'scope-actions');
  actions.append(
    button('全選択', () => { selected = new Set(leaves.keys()); refresh(); onChange(); }, 'secondary'),
    button('選択をクリア', () => { selected.clear(); refresh(); onChange(); }, 'secondary'));
  tree.open = practiceTreeStates.get(activeSubject) ?? false;
  tree.addEventListener('toggle', () => practiceTreeStates.set(activeSubject, tree.open));
  tree.append(actions, list);
  if (all) selected = new Set(leaves.keys());
  refresh();
  return { tree, questions: () => questionPool, title: () => title, description: () => selection.textContent };
}

function showHome(moveFocus) {
  const body = el('div', null, 'roomy');
  const all = sections.flatMap(section => section.questions);
  const groups = sectionGroups(true);
  const tools = el('div', null, 'stack');
  const controls = el('div', null, 'controls');
  const scopePicker = practiceScopeTree(groups, update);
  const chemistry = activeSubject === 'chemistry';
  const matchingQuestions = () => {
    const questions = filteredQuestions(scopePicker.questions());
    return chemistry && chemistryLevel ? questions.filter(q => q.difficulty === chemistryLevel) : questions;
  };
  const [filterLabel, filterField] = select('出題条件', filters, filter);
  const [thresholdLabel, thresholdField] = select('正答率がこの値未満', [50, 60, 70, 80, 90, 100].map(value => [value, value + '%']), String(threshold));
  controls.append(filterLabel, thresholdLabel);
  if (chemistry) {
    const [label, field] = select('化学の難易度', levelNames.map((title, i) => [String(i), title]), String(chemistryLevel));
    field.id = 'chemistry-level';
    field.onchange = () => { chemistryLevel = Number(field.value); update(); };
    label.classList.add('chemistry-level');
    controls.append(label);
  }
  const match = el('div', null, 'practice-target');
  match.setAttribute('role', 'status');
  const preview = el('details');
  preview.append(el('summary', '対象の問題を見る'));
  const previewList = el('ul', null, 'results');
  preview.append(previewList);
  function populatePreview() {
    if (!preview.open) return;
    previewList.replaceChildren();
    for (const question of matchingQuestions()) {
      const row = el('li', null, 'row result-row');
      row.append(el('span', levelText(question) + (question.label || question.prompt), 'stat-name'),
        el('span', rate(count(question)), 'muted'));
      previewList.append(row);
    }
  }
  preview.addEventListener('toggle', populatePreview);
  const start = button('練習を始める', () => {
    const questions = matchingQuestions();
    if (!questions.length) return;
    const title = scopePicker.title() + (chemistry && chemistryLevel ? '・★' + chemistryLevel : '');
    openQuiz(questions, filter === 'all' ? title : title + '・' + filters.find(([id]) => id === filter)[1]);
  });
  const quickFilters = el('div', null, 'quick-filters');
  const shortcuts = ['all', 'review', 'unseen'].map(id => {
    const name = filters.find(([value]) => id === value)[1];
    const item = button(name, () => {
      filterField.value = id;
      update();
    }, 'filter-chip');
    quickFilters.append(item);
    return [id, item];
  });
  function update() {
    filter = filterField.value;
    threshold = Number(thresholdField.value);
    thresholdLabel.hidden = filter !== 'low';
    const size = matchingQuestions().length;
    const scope = el('span', scopePicker.description(), 'muted');
    scope.title = scope.textContent;
    const condition = filter === 'low' ? '正答率' + threshold + '%未満' : filterField.selectedOptions[0].textContent;
    match.replaceChildren(scope, el('strong', size + '問'), el('span', (chemistry && chemistryLevel ? '★' + chemistryLevel + ' ' : '') + condition, 'muted'));
    start.disabled = !size;
    preview.hidden = !size;
    if (preview.hidden) preview.open = false;
    populatePreview();
    for (const [id, item] of shortcuts) item.setAttribute('aria-pressed', String(id === filter));
  }
  for (const field of [filterField, thresholdField]) field.addEventListener('change', update);
  update();
  const actions = el('div', null, 'practice-actions');
  actions.append(match, start);
  tools.append(panel(el('h2', '絞り込み練習'), scopePicker.tree, quickFilters, controls, actions, preview));

  const bySection = el('section', null, 'stack');
  bySection.append(el('h2', 'セクションから始める'));
  if (chemistry && toshinUnavailable) {
    bySection.append(el('p', '東進 一問一答を読み込めませんでした。再読み込みしてください。','warning'));
  }
  for (const [name, items] of groups) {
    const key = activeSubject + ':' + name;
    const group = sectionGroup(name, items, key, groups.length === 1, 'section-group');
    group.append(...(activeSubject === 'chemistry' ? chemistryTopicGroups(items, key) : chapterGroups(items, key)));
    bySection.append(group);
  }
  const related = el('nav', null, 'related-atlases');
  related.setAttribute('aria-label', '関連する学習アプリ');
  for (const [title, path] of [['Study Atlas', 'study-atlas.html'], ['Anki Atlas', '']]) {
    const link = el('a', title);
    link.href = 'https://kenken49-2401.github.io/anki-synchronizer/' + path;
    related.append(link);
  }
  body.append(heading('一問一答クイズ'), ankiSourceLink(false), subjectPicker());
  const saved = integrals && readRun(integrals.questions);
  if (saved) body.append(button('積分を再開（第' + saved.questions[saved.position].number + '問・採点済み' + saved.answers.size + '問）', () => {
    activeSubject = 'mathematics';
    sections = sectionsBySubject.get(activeSubject);
    practiceScope = null;
    openQuiz(saved.questions, saved.title, null, saved);
  }));
  if (activeSubject === 'mathematics') {
    if (integrals) body.append(button('積分100問を始める', () => openQuiz(integrals.questions, integralTitle), saved ? 'secondary' : 'primary'),
      el('p','積分だけの練習は、このブラウザに途中の式と進み具合を1回分保存できます。','muted'));
    else body.append(el('p','積分100問を読み込めませんでした。再読み込みしてください。','warning'));
  }
  body.append(studyOverview(all), tools, bySection);
  if (activeSubject === 'english') body.append(related);
  render(body, moveFocus);
}

function dailyPanel(previous) {
  const card = el('section', null, 'panel daily');
  const head = el('div', null, 'row');
  const [, scope] = select('', [['all', '全教科'], ...subjectBanks.filter(b => sectionsBySubject.has(b.id))
    .map(b => [b.id, b.title])], previous?.querySelector('select').value ?? 'all');
  scope.setAttribute('aria-label', '日別の教科');
  head.append(el('h2', '日別の記録'), scope);
  const date = el('input');
  date.type = 'date';
  date.setAttribute('aria-label', '記録の日付');
  date.max = dayKey(new Date());
  date.value = previous?.querySelector('input').value || date.max;
  const today = button('今日', () => { date.value = date.max; refresh(); }, 'secondary');
  const nav = el('div', null, 'row');
  function shiftWeek(offset, label) {
    const move = button(offset < 0 ? '‹' : '›', () => {
      const target = new Date(date.value + 'T12:00:00');
      target.setDate(target.getDate() + offset);
      date.value = dayKey(target) > date.max ? date.max : dayKey(target);
      refresh();
    }, 'secondary');
    move.setAttribute('aria-label', label);
    return move;
  }
  const forward = shiftWeek(7, '次の7日間');
  nav.classList.add('date-nav');
  nav.append(shiftWeek(-7, '前の7日間'), date, forward, today);
  const metrics = el('div', null, 'day-metrics');
  metrics.setAttribute('aria-live', 'polite');
  const chart = el('div', null, 'day-chart');
  const detail = el('p', '', 'muted');
  const note = el('details');
  note.append(el('summary', '集計方法'), el('p', '計測開始後の通常クイズが対象です。端末の日付で採点日に集計し、解き直しも1回に数えます。解答時間は出題から回答または模範解答の表示まで。画面を離れた時間は除きます。Ankiの記録は別集計です。'));
  card.append(head, nav, metrics, detail, chart, note);
  let days;
  function loadDays() {
    const entries = scope.value === 'all' ? Object.values(history)
      : [...new Set([...sectionsBySubject.get(scope.value), ...(archivedSectionsBySubject.get(scope.value) ?? [])].flatMap(s => s.questions.flatMap(q=>[q.id,...(q.historyAliases??[]),...(q.comboSourceIds??[]),...(q.inheritedQuestions??[]).flatMap(m=>m.comboSourceIds??[])])))].map(id => history[id]);
    days = summarizeDays(entries);
    refresh();
  }
  function refresh(keepWeek = false) {
    if (!date.value || !date.validity.valid) date.value = date.max;
    const key = date.value;
    const d = days[key];
    today.disabled = key === date.max;
    forward.disabled = today.disabled;
    metrics.replaceChildren();
    for (const [label, value] of [
      ['解いた問題', (d?.unique ?? 0) + '問'],
      ['解答時間', d ? formatQuizDuration(Math.round(d.ms / 1000)) : '—'],
      ['正答率', d ? rate(d) : '—'],
    ]) {
      const metric = el('div');
      metric.append(el('span', label), el('strong', value));
      metrics.append(metric);
    }
    detail.textContent = d ? '正解 ' + d.correct + ' / ' + d.attempts + '回（解き直し込み） · 平均 ' +
      (d.ms / d.attempts / 1000).toFixed(1) + '秒' : 'この日の回答記録はありません';
    if (!keepWeek) {
      chart.replaceChildren();
      const end = new Date(key + 'T12:00:00');
      const dates = Array.from({length: 7}, (_, i) => {
        const day = new Date(end);
        day.setDate(end.getDate() - 6 + i);
        return day;
      });
      const max = Math.max(1, ...dates.map(day => days[dayKey(day)]?.unique ?? 0));
      for (const day of dates) {
        const id = dayKey(day);
        const n = days[id]?.unique ?? 0;
        const bar = button('', () => { date.value = id; refresh(true); }, 'day-bar');
        bar.dataset.day = id;
        bar.setAttribute('aria-label', id + ' ' + n + '問');
        const fill = el('span');
        fill.style.height = (n / max * 44) + 'px';
        bar.append(el('b', String(n)), fill, el('span', (day.getMonth()+1) + '/' + day.getDate()));
        chart.append(bar);
      }
    }
    for (const bar of chart.children) bar.setAttribute('aria-pressed', String(bar.dataset.day === key));
  }
  date.addEventListener('change', () => refresh());
  scope.addEventListener('change', loadDays);
  loadDays();
  return card;
}

function showStats(moveFocus) {
  const origin = app.querySelector('.quiz-page') && session?.fromProgress;
  let restore = origin?.subject === activeSubject ? origin : null;
  let opener;
  const body = el('div', null, 'score-page');
  const top = el('div', null, 'row');
  top.append(heading('成績'), ankiSourceLink(true));
  const sync = el('details', null, 'score-sync');
  sync.append(el('summary', 'GitHub同期 · ' + (syncSettings() ? '接続中' : '未接続（この端末のみ）')), syncSettingsPanel());
  const block = el('section', null, 'panel score-progress');
  const fields = el('div', null, 'score-fields');
  const groups = sectionGroups();
  const [rangeLabel, range] = select('範囲', [['all', 'すべて'], ...sectionScopeOptions(groups)], 'all');
  if (restore) range.value = restore.range;
  fields.append(subjectPicker(), rangeLabel);
  const list = el('div', null, 'stats-list');
  const summary = el('div', null, 'score-overview');
  block.append(el('h2', '教科別の進捗'), fields, summary, list);
  function caption(title, questions, tag) {
    const stats = aggregate(questions);
    const line = el('summary');
    line.append(el(tag, title), el('small', stats.correct + ' / ' + questions.length + '問'));
    return line;
  }
  function sectionRow(section, readOnly = false) {
    const details = el('details', null, 'score-section');
    details.append(caption(section.title, section.questions, 'h2'));
    function populate() {
      if (!details.open || details.querySelector('ul')) return;
      const results = el('ul', null, 'results');
      const stats = aggregate(section.questions);
      details.append(el('small', '正解済み ' + stats.percent + '% · 回答済み ' + stats.answered + '問', 'muted'));
      for (const question of section.questions) {
        const current = count(question);
        const row = el('li', null, 'result-row');
        const launch = readOnly ? el('div', null, 'score-launch') : button(null, () => openQuiz([question], section.title, {
          subject: activeSubject, range: range.value, section: section.id, question: question.id,
          date: body.querySelector('.daily input').value, scope: body.querySelector('.daily select').value,
        }), 'score-launch');
        if (restore?.section === section.id && restore.question === question.id) opener = launch;
        const name = levelText(question) + (question.label || question.prompt || '問題 ' + question.number);
        launch.append(el('span', name + (current.review?.marked ? ' · 要復習' : ''), 'stat-name'), el('span', current.attempts
          ? rate(current) + '（' + current.correct + '/' + current.attempts + '）' : '未回答', 'muted'));
        if (!readOnly) launch.append(el('strong', '解く'));
        row.append(launch);
        results.append(row);
      }
      details.append(results);
    }
    details.addEventListener('toggle', populate);
    if (restore?.section === section.id) {
      details.open = true;
      populate();
    }
    return details;
  }
  function showSections() {
    const filtered = range.value !== 'all';
    list.replaceChildren();
    const ids = new Map();
    for (const [name, items] of groups) {
      const selected = orderedCatalogSections(items).filter(s => !filtered || s.id === range.value);
      if (!selected.length) continue;
      const questions = [...new Map(selected.flatMap(s => s.questions.map(q => [q.id, q]))).values()];
      for (const q of questions) ids.set(q.id, q);
      const group = el('details', null, 'score-group');
      group.append(caption(name, questions, 'strong'), ...selected.map(section => sectionRow(section)));
      group.open = filtered || selected.some(s => s.id === restore?.section);
      if (filtered) group.querySelector('details').open = true;
      list.append(group);
    }
    const total = aggregate([...ids.values()]);
    summary.replaceChildren(el('strong', '正解済み ' + total.correct + ' / ' + ids.size + '問（' + total.percent + '%）'),
      progressBar(total.correct, Math.max(1, ids.size), '正解済みの割合'),
      el('small', '回答済み ' + total.answered + '問 · 一度でも正解した問題を集計', 'muted'));
  }
  range.addEventListener('change', showSections);
  showSections();
  const daily = dailyPanel(app.querySelector('.daily'));
  if (restore) {
    daily.querySelector('input').value = restore.date;
    const field = daily.querySelector('select');
    field.value = restore.scope;
    field.dispatchEvent(new Event('change'));
    restore = null;
  }
  body.append(top, roundArchivePanel(), daily, sync, block);
  const archive = archivedSectionsBySubject.get(activeSubject) ?? [];
  if (archive.length) {
    const shelf = el('details', null, 'panel score-section');
    shelf.append(el('summary', 'アーカイブ済みの教材'));
    shelf.addEventListener('toggle', () => {
      if (!shelf.open || shelf.childElementCount > 1) return;
      const groups = new Map();
      for (const section of archive) {
        const collection = section.collection;
        if (!groups.has(collection)) groups.set(collection, []);
        groups.get(collection).push(section);
      }
      for (const [name, items] of groups) {
        const group = el('details', null, 'score-group');
        group.append(caption(name, items.flatMap(s => s.questions), 'strong'),
          ...items.map(section => sectionRow(section, true)));
        shelf.append(group);
      }
    });
    body.append(shelf);
  }
  render(body, moveFocus);
  if (opener) requestAnimationFrame(() => {
    if (!opener.isConnected) return;
    opener.focus({ preventScroll: true });
    opener.scrollIntoView({ block: 'center' });
  });
}

function syncStatus() {
  const status = el('p', syncMessage, 'muted');
  status.id = 'sync-status';
  status.setAttribute('role', 'status');
  return status;
}

function syncSettingsPanel() {
  const form = el('form', null, 'stack');
  const connection = syncSettings();
  const token = el('input');
  const key = el('input');
  for (const [label, input, placeholder] of [
    ['GitHubアクセストークン', token, 'GitHubで発行したトークン'],
    ['成績の復号キー', key, '成績データ用の復号キー'],
  ]) {
    const field = el('label', label);
    input.type = 'password';
    input.required = true;
    input.autocomplete = 'off';
    input.placeholder = placeholder;
    field.append(input);
    form.append(field);
  }
  const remember = el('input');
  remember.type = 'checkbox';
  const rememberLabel = el('label');
  rememberLabel.append(remember, ' 自分専用の端末に接続を保存する');
  const link = el('a', 'GitHubでトークンを作成');
  link.href = 'https://github.com/settings/personal-access-tokens/new';
  link.target = '_blank';
  link.rel = 'noopener';
  const connect = el('button', '接続して同期', 'primary');
  connect.type = 'submit';
  form.append(el('p', 'review-test-app のみにアクセスできる fine-grained トークンで、Contents の Read and write を許可してください。', 'muted'), rememberLabel,
    el('small', 'このブラウザーのプロファイルを使える人は、保存した接続も使えます。共用端末では選ばないでください。', 'muted'), link, connect);
  form.hidden = Boolean(connection);
  const controls = el('div', null, 'stack');
  controls.hidden = !connection;
  const now = button('今すぐ同期', async () => {
    now.disabled = true;
    if (await requestSync() && location.hash === '#stats') showStats(false);
    now.disabled = false;
  }, 'secondary');
  const disconnect = button('接続を解除', () => {
    revokeSyncEpoch();
    saveSyncSettings(null);
    void forgetSyncConnection().catch(() => {});
    setRoundSyncPreference(false);
    showSyncStatus('このブラウザーのGitHub接続を解除しました。');
    showStats(false);
  }, 'secondary');
  controls.append(now, disconnect);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!token.value.trim().startsWith('github_pat_')) {
      showSyncStatus('fine-grained トークンを入力してください。');
      return;
    }
    connect.disabled = true;
    try {
      const settings = { token: token.value.trim(), recoveryKey: key.value.trim() };
      const epoch = syncEpoch();
      const keep = remember.checked;
      saveSyncSettings(settings, { epoch, memoryOnly: keep });
      if (await requestSync()) {
        if (epoch !== syncEpoch()) return;
        if (keep) {
          try {
            await rememberSyncConnection(settings, epoch);
          } catch {
            if (epoch !== syncEpoch()) return;
            saveSyncSettings(settings, { epoch });
            showSyncStatus('同期しましたが、この端末に接続を保存できませんでした。現在のタブでは接続中です。');
          }
        }
        if (location.hash === '#stats') showStats(false);
      } else if (epoch === syncEpoch()) {
        saveSyncSettings(null);
      }
    } catch {
      showSyncStatus('このブラウザに同期設定を保存できません。');
    } finally {
      connect.disabled = false;
    }
  });
  return panel(el('h2', 'GitHub同期'),
    el('p', '接続中は各回答を保存し、暗号化した成績を順次同期します。別端末では同じ復号キーで接続してください。端末への接続保存を選ばない場合、接続は現在のタブだけです。過去の演習結果は、成績の「過去の演習結果」で個別に同期をオンにできます。', 'muted'),
    form, controls, syncStatus());
}

function openSection(section) {
  const { questions, title } = section;
  const unanswered = questions.filter(question => count(question).attempts === 0);
  const lastMissed = questions.filter(question => {
    const { attempts, lastCorrect, review } = count(question);
    return attempts === 0 || lastCorrect === false || !!review?.marked;
  });
  const everMissed = questions.filter(question => {
    const { attempts, correct, review } = count(question);
    return attempts === 0 || attempts > correct || !!review?.marked;
  });
  const dialog = el('dialog', null, 'panel stack section-start');
  const heading = el('h2', title + ' の練習方法');
  heading.id = 'section-start-heading';
  dialog.setAttribute('aria-labelledby', heading.id);
  function begin(picks, label) {
    dialog.close();
    openQuiz(picks, label);
  }
  function practiceOption(label, picks, style) {
    const control = button(label + '（' + picks.length + '問）',
      () => begin(picks, picks === questions ? title : title + '・' + label), style);
    control.disabled = picks.length === 0;
    return control;
  }
  dialog.append(heading);
  if (activeSubject === 'chemistry') {
    const levels = el('div', null, 'section-levels');
    levels.setAttribute('role', 'group');
    levels.setAttribute('aria-label', 'この範囲を難易度別に練習');
    for (const level of [1, 2, 3]) {
      const picks = questions.filter(question => question.difficulty === level);
      const option = button('★' + level, () => begin(picks, title + '・★' + level), 'secondary');
      option.append(el('span', picks.length + '問'));
      option.title = levelNames[level];
      option.disabled = !picks.length;
      levels.append(option);
    }
    dialog.append(levels);
  }
  dialog.append(
    practiceOption('前回不正解・未回答・要復習', lastMissed, lastMissed.length ? 'primary' : 'secondary'),
    practiceOption('一度以上不正解・未回答・要復習', everMissed, 'secondary'),
    practiceOption('未回答のみ', unanswered, 'secondary'),
    practiceOption('すべて', questions, lastMissed.length ? 'secondary' : 'primary'),
    button('戻る', () => dialog.close(), 'secondary'));
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  app.append(dialog);
  dialog.showModal();
}

function practiceQuestion(question) {
  const base = question.originalQuestion ?? question;
  if(base.choiceVariant)return choosePractice(base,Math.random()<0.5);
  const variant = base.practiceVariant;
  if (base.shuffleChoices || variant?.inorganic) return drawInorganic(base);
  if (!variant || Math.random() >= (variant.frequency ?? 0.5)) return base;
  const { prompt, answer, explanation } = variant;
  return { ...base, prompt, label: prompt, answer, explanation, originalQuestion: base };
}

const seikey='review-test-app:politics-choice:run:v1';
const civicsSubjects=['politics-economics','public-studies'];
function currentCivicsChoices(){
 return new Map(civicsSubjects.flatMap(id=>(sectionsBySubject.get(id)??[]).flatMap(s=>s.questions.filter(q=>q.choicePractice).map(q=>[q.id,q]))));
}
function chooseChoiceRoundSubject(subject,qs){
 if(subject==='public-studies')return subject;
 const publicIds=new Set((sectionsBySubject.get('public-studies')??[]).flatMap(s=>s.questions.map(q=>q.id)));
 return qs.length&&qs.every(q=>publicIds.has(q.id))?'public-studies':'politics-economics';
}
function historicalSeikeiDisplay(q){
 return seikeiDisplayedQuestion(q,q.choiceDisplayAlternate??[originalSeikeiChoiceById.get(q.id),unmergedSeikeiChoiceById.get(q.id)].some(old=>old?.choiceVariant?.prompt===q.prompt));
}
function appendSeikeiDisplayedContext(target,q,displayed){
 const material=q.choicePractice?.context?renderChoiceMaterial(q.choicePractice,q):null;
 if(material||displayed.context){
   const premise=material||el('p',readableSeikeiText(withSeikeiYear(displayed.context,q)),'seikei-readable');
   premise.lang='ja';
   if(premise.tagName==='P')premise.style.whiteSpace='pre-line';
   target.append(el('p',displayed.label,'muted'),premise);
 }
 if(displayed.trueFalse||(!q.matching&&(material||displayed.context)))target.append(el('p',displayed.trueFalse?'今回判定する記述':'今回の設問','muted'));
}
function saveSeikei(){if(!session?.choiceRun)return;const s=session;try{sessionStorage.setItem(seikey,JSON.stringify({picks:s.questions.map(q=>[q.id,q.originalQuestion?.choiceVariant?q.prompt:null]),title:s.title,subject:s.roundSubject,pos:s.position,from:s.fromProgress,answers:[...s.answers],outcomes:[...s.outcomes],principles:[...(s.principleSnapshots??[])],drafts:[...s.drafts],times:[...s.solveTime],elapsed:elapsedQuizSeconds()*1000,review:s.reviewFromResults,roundId:s.roundId,endedAt:s.endedAt}));}catch{}}
// Reconcile only unanswered work. Marked positions and completed rounds retain their actual old IDs and results.
function migrateSeikeiQueue(d,ids){
 if(d.endedAt||d.review||d.pos>=d.picks.length)return d;
 const children=new Map();for(const q of ids.values()){for(const id of new Set([q.splitParentId,...(q.comboSourceIds??[])].filter(x=>x&&x.endsWith('-matching')))){if(!children.has(id))children.set(id,[]);children.get(id).push(q);}}
 const outcomes=new Map(d.outcomes),answers=new Map(d.answers),idx=new Map(),picks=[];let changed=false;
 for(const [i,pick] of d.picks.entries()){const [id]=pick;idx.set(i,picks.length);const fresh=!ids.has(id)&&!outcomes.has(i)&&!answers.has(i)?children.get(id):null;
 if(fresh?.length){changed=true;for(const q of fresh)picks.push([q.id,null]);}else picks.push(pick);}
 if(!changed)return d;idx.set(d.picks.length,picks.length);
 const remap=(a,dropReplaced=false)=>(a??[]).filter(([i])=>idx.has(i)&&(!dropReplaced||picks[idx.get(i)]?.[0]===d.picks[i]?.[0])).map(([i,x])=>[idx.get(i),x]);
 return {...d,picks,pos:idx.get(d.pos),answers:remap(d.answers),outcomes:remap(d.outcomes),principles:remap(d.principles,true),drafts:remap(d.drafts,true),times:remap(d.times)};
}
function restoreSeikei(){try{let d=JSON.parse(sessionStorage.getItem(seikey));if(!d?.picks?.length||d.picks.length>5000)return;const ids=currentCivicsChoices();d=upgradePendingEditorialPicks(migrateSeikeiQueue(d,ids),ids);const qs=d.picks.map(([id,p])=>{let q=ids.get(id)??unmergedSeikeiChoiceById.get(id);if(!q||(p!==null&&q.choiceVariant?.prompt!==p))q=originalSeikeiChoiceById.get(id);if(!q||!q.choicePractice||(p!==null&&q.choiceVariant?.prompt!==p))throw Error();return choosePractice(q,p!==null)});if(!Number.isInteger(d.pos)||d.pos<0||d.pos>qs.length)return;const outcomes=new Map(d.outcomes),subject=chooseChoiceRoundSubject(d.subject,qs);session={choiceRun:true,fromProgress:d.from??null,title:d.title,roundSubject:subject,structure:false,questions:qs,position:d.pos,answers:new Map(d.answers),outcomes,principleSnapshots:new Map([...outcomes.keys()].map(i=>[i,{id:qs[i].id,key:statementKey(qs[i]),text:null}]).concat((d.principles??[]).filter(([i,v])=>outcomes.has(i)&&v&&typeof v.text==="string"))),drafts:new Map(d.drafts),solveTime:new Map(d.times),correct:[...outcomes.values()].filter(Boolean).length,missed:[...outcomes].filter(x=>!x[1]).map(([i])=>qs[i]),revealed:new Set(),solving:null,reviewFromResults:d.review,elapsedMilliseconds:d.elapsed,activeSince:null,roundId:d.roundId,endedAt:d.endedAt};if(location.hash==='#quiz'){activeSubject=subject;sections=sectionsBySubject.get(activeSubject)}}catch{}}
function saveIntegralDraft() { saveSeikei();
  if (!session?.integralRun) return true;
  updateQuizTimer();
  const ok = saveRun(session);
  if (!ok && !session.warned) {
    session.warned = true;
    alert('積分の途中保存ができません。ブラウザの空き容量と保存設定を確認してください。');
  }
  return ok;
}

function openQuiz(questions, title, fromProgress = null, resume = null) {
  const integralRun = !fromProgress && questions.length > 0 && questions.every(q => q.integral);
  if (integralRun && !resume && readRun(integrals.questions) && !confirm('保存中の積分を新しい練習で置き換えますか？ 採点済みの成績は残ります。')) return;
  session = {
    fromProgress, roundSubject:activeSubject,
    structure: questions.every(q => q.kind === 'structure'),
    questions: questions.map(q => fromProgress && !q.shuffleChoices && !q.choiceVariant ? q : practiceQuestion(q)), title, position: 0, answers: new Map(), drafts: new Map(), correct: 0, missed: [],
    solveTime: new Map(), revealed: new Set(), solving: null, outcomes: new Map(), reviewFromResults: false, elapsedMilliseconds: 0, activeSince: null,
    choiceRun:civicsSubjects.includes(activeSubject) && questions.length>0 && questions.every(q=>q.choicePractice), integralRun, ...resume,
  };
  saveIntegralDraft();
  if(!session.choiceRun)try{sessionStorage.removeItem(seikey);}catch{}
  if (location.hash === '#quiz') route(true);
  else location.hash = 'quiz';
}

function elapsedQuizSeconds(now = performance.now()) {
  const activeMilliseconds = now - (session.activeSince ?? now);
  return Math.floor((session.elapsedMilliseconds + activeMilliseconds) / 1000);
}

function formatQuizDuration(seconds) {
  if (seconds < 60) return seconds + '秒';
  return Math.floor(seconds / 60) + '分' + (seconds % 60) + '秒';
}

function updateQuizTimer() {
  if (!session) return;
  const visible = location.hash === '#quiz' && Boolean(session.questions[session.position]);
  const running = visible && session.answers.size < session.questions.length
    && document.visibilityState === 'visible' && document.hasFocus();
  const now = performance.now();
  // Charge the interval to the position displayed before any navigation.
  if (session.solving) {
    const { index, start } = session.solving;
    session.solveTime.set(index, (session.solveTime.get(index) ?? 0) + now - start);
  }
  session.solving = running && !session.answers.has(session.position) && !session.revealed.has(session.position)
    ? { index: session.position, start: now } : null;
  if (running) {
    session.activeSince ??= now;
    quizTimerInterval ??= window.setInterval(updateQuizTimer, 250);
  } else if (session.activeSince !== null) {
    session.elapsedMilliseconds += now - session.activeSince;
    session.activeSince = null;
    window.clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
  quizTimerBar.hidden = !visible;
  if (visible) {
    const label = '経過時間 ' + formatQuizDuration(elapsedQuizSeconds(now));
    if (quizTimer.textContent !== label) quizTimer.textContent = label;
  }
}

function questionImage(question, showExcerpt) {
  const { page, top, height } = question.source;
  const path = './question-pages/' + page + '.webp';
  const container = el('div', null, 'source-question');
  if (showExcerpt) {
    const viewport = el('div', null, 'source-excerpt');
    const image = el('img');
    image.alt = '問題 ' + question.number + ' の掲載箇所';
    image.addEventListener('load', () => {
      viewport.style.setProperty('--excerpt-ratio', image.naturalWidth + ' / ' + height);
      image.style.setProperty('--excerpt-offset', -100 * top / image.naturalHeight + '%');
    });
    image.src = path;
    viewport.append(image);
    container.append(viewport);
  }

  const expanded = el('details');
  expanded.append(el('summary', showExcerpt ? '問題ページ全体を表示' : '原文の写真を確認'));
  const fullPage = el('img', null, 'source-page');
  fullPage.alt = '問題 ' + question.number + ' を含む問題ページ';
  const open = el('a', '画像を開いて拡大');
  open.href = path;
  open.target = '_blank';
  open.rel = 'noopener';
  expanded.append(fullPage, open);
  expanded.addEventListener('toggle', () => {
    if (expanded.open && !fullPage.hasAttribute('src')) fullPage.src = path;
  });
  container.append(expanded);
  return container;
}

function progressReturn() {
  return button('進捗に戻る', () => { location.hash = 'stats'; });
}

function skipControl(offset) {
  const control = button('問題を飛ばす', () => moveQuiz(offset), 'secondary quiz-skip');
  control.title = '採点せず、未回答のまま次へ';
  return control;
}

function moveQuiz(offset) {
  session.position += offset;
  saveIntegralDraft();
  showQuiz(true);
  window.scrollTo(0, 0);
}

function nextWrongIndex(after) {
  return session.questions.findIndex((_, index) => index > after && session.outcomes.get(index) === false);
}

function resultNavigation() {
  const back = button('結果一覧に戻る', returnToResults, 'secondary');
  const next = nextWrongIndex(session.position);
  return next < 0 ? [back] : [back, button('次の誤答へ', () => openResultQuestion(next))];
}

function openResultQuestion(index) {
  if (!session.questions[index]) return;
  session.reviewFromResults = true;
  session.position = index;
  showQuiz(true);
  window.scrollTo(0, 0);
}

function returnToResults() {
  const index = session.position;
  session.reviewFromResults = false;
  session.position = session.questions.length;
  showSummary(false);
  const opener = document.getElementById('result-review-' + index);
  if (opener) {
    opener.focus({ preventScroll: true });
    opener.scrollIntoView({ block: 'nearest' });
  }
}

function normalizeAnswer(value, format) {
  const text = value.normalize('NFKC').replace(/−/g, '-');
  if (format === 'phrase') return text.toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.。,]+$/, '');
  if (format === 'formula') {
    return text.replace(/[\s^]/g, '').replace(/->/g, '→').replace(/[。.,]+$/, '');
  }
  if (format === 'numeric') return text.trim().replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1').replace(/\s*%$/, '');
  if (format === 'digit-sequence') return text.trim().replace(/(?:[\s,、・→]|->)+/g, '');
  const normalized = text.trim().toLowerCase().replace(/[。.,]+$/, '');
  return /^(?:x|×|ばつ|バツ)$/.test(normalized) ? '×' : normalized;
}

function matchesAnswerFields(response, expected, unordered, fields) {
  if (!Array.isArray(response) || response.length !== expected.length) return false;
  const actual = response.map((value, index) => normalizeAnswer(value, fields[index].format));
  const correct = expected.map((value, index) => normalizeAnswer(value, fields[index].format));
  const interchangeable = unordered === true ? correct.map((_, index) => index) : unordered ?? [];
  if (interchangeable.length) {
    for (const marks of [actual, correct]) {
      const sorted = interchangeable.map(index => marks[index]).sort();
      interchangeable.forEach((index, position) => { marks[index] = sorted[position]; });
    }
  }
  return correct.every((answer, index) => {
    if (actual[index] === answer) return true;
    const { aliases, format } = fields[index];
    return aliases?.some(value => actual[index] === normalizeAnswer(value, format)) ?? false;
  });
}

function reorderForm(question, position, submit) {
  const form = el('form');
  const fieldset = el('fieldset', null, 'exam-fields');
  const selected = el('div', null, 'order-line order-selected');
  const pool = el('div', null, 'order-line');
  const check = el('button', '採点する', 'primary');
  check.type = 'submit';
  const chunks = question.chunks;
  const picked = session.drafts.get(position)?.slice() ?? [];
  const order = chunks.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((v, i) => v === i)) order.push(order.shift());
  function paint() {
    selected.replaceChildren();
    pool.replaceChildren();
    if (!picked.length) selected.append(el('span', 'ここに英文が入ります', 'muted'));
    for (const i of [...picked, ...order.filter(i => !picked.includes(i))]) {
      const used = picked.includes(i);
      const chip = button(chunks[i], () => {
        if (used) picked.splice(picked.indexOf(i), 1);
        else picked.push(i);
        session.drafts.set(position, picked.slice());
        paint();
        (pool.querySelector('button') ?? check).focus({ preventScroll: true });
      }, used ? 'primary' : 'secondary');
      (used ? selected : pool).append(chip);
    }
    check.disabled = picked.length !== chunks.length;
  }
  paint();
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!check.disabled) submit([picked.map(i => chunks[i]).join(' ')]);
  });
  fieldset.append(el('legend', '英文'), selected, pool, check);
  form.append(fieldset);
  return { form, fieldset };
}

function examAnswerForm(fields, position, submit) {
  const form = el('form');
  const fieldset = el('fieldset', null, 'exam-fields');
  const legend = el('legend', '解答欄');
  const draft = session.drafts.get(position) ?? [];
  const entries = el('div', null, 'controls');
  const inputs = fields.map(({ label, symbols, inputMode, language }, index) => {
    if (symbols) {
      const [wrapper, field] = select(label, [['', '記号を選ぶ'], ...symbols.map(symbol => [symbol, symbol])], draft[index] ?? '');
      field.setAttribute('aria-label', label);
      field.required = true;
      entries.append(wrapper);
      return field;
    }
    const wrapper = el('label', label);
    const field = el('input');
    field.type = 'text';
    field.lang = language ?? 'en';
    if (inputMode) field.inputMode = inputMode;
    field.autocomplete = 'off';
    field.autocapitalize = 'off';
    field.spellcheck = false;
    field.required = true;
    field.value = draft[index] ?? '';
    wrapper.append(field);
    entries.append(wrapper);
    return field;
  });
  const check = el('button', '採点する', 'primary');
  check.type = 'submit';
  const values = () => inputs.map(input => input.value);
  form.addEventListener('input', () => session.drafts.set(position, values()));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const response = values();
    if (response.every(value => normalizeAnswer(value))) submit(response);
  });
  fieldset.append(legend, entries, check);
  form.append(fieldset);
  return { form, fieldset };
}

function workbookScan(question, side) {
  const { page, index, photo, fullPrompt } = question.workbook;
  const showPage = side === 'prompt' && fullPrompt;
  const label = side === 'prompt' ? '問題の原文' : '解答・解説の原文';
  const base = './workbook-dec04/' + page + '-' + side;
  const fragment = document.createDocumentFragment();
  const excerpt = el('img', null, 'source-page');
  excerpt.alt = '冊子 ' + page + 'ページ 問題 ' + question.number + ' ' + label;
  excerpt.loading = 'lazy';
  excerpt.src = base + (showPage ? '' : '-' + index) + '.webp';
  const detail = el('details');
  detail.append(el('summary', 'このページの' + label + 'を表示'));
  const image = el('img', null, 'source-page');
  image.alt = '冊子 ' + page + 'ページ ' + label;
  const link = el('a', '画像を開いて拡大');
  link.href = base + '.webp';
  link.target = '_blank';
  link.rel = 'noopener';
  detail.append(image, link);
  detail.addEventListener('toggle', () => {
    if (detail.open && !image.hasAttribute('src')) image.src = link.href;
  });
  const zoom = el('a');
  zoom.href = excerpt.src;
  zoom.target = '_blank';
  zoom.rel = 'noopener';
  zoom.append(excerpt);
  fragment.append(zoom);
  if (showPage) fragment.append(link);
  else fragment.append(detail);
  if (side === 'answer') {
    const original = el('a', '撮影したページ全体を開く');
    original.href = './workbook-dec04/photo-' + photo + '.webp';
    original.target = '_blank';
    original.rel = 'noopener';
    fragment.append(original);
  }
  return fragment;
}

function workbookReference(question, side, open = false) {
  const detail = el('details', null, 'workbook-photo');
  detail.open = open;
  detail.append(el('summary', side === 'prompt' ? '問題の写真' : '解答・解説の写真'));
  const load = () => {
    if (detail.open && detail.childElementCount === 1) detail.append(workbookScan(question, side));
  };
  detail.addEventListener('toggle', load);
  load();
  return detail;
}

function showWorkbookExplanation(container, question) {
  const { answerText, reviewAnswer, noScan } = question.workbook;
  container.append(el('h3', '解答・解説'));
  if (answerText) container.append(el('p', answerText, 'sample-answer'));
  appendCivicsNote(container, question);
  if (reviewAnswer) container.append(el('p', '文字起こしに判読しにくい箇所があります。', 'muted'));
  if (!noScan) container.append(workbookReference(question, 'answer', !answerText));
}

function appendCivicsNote(container, question) {
  const note = civicsNotes.get(question.id);
  if (!note) return;
  const choices = !question.booklet && (question.choices?.length > 2 || question.choiceSet || /①.*②/s.test(question.prompt));
  const title = choices ? '選択肢の見分け方' : question.explanation || question.workbook || question.booklet ? '関連知識・具体例' : '解説';
  container.append(el('strong', title), el('p', note));
}

function appendChemistryNote(container, question) {
  if (question.originalQuestion && question.prompt !== question.originalQuestion.prompt) return;
  const note = chemistryNotes.get(question.id);
  if (!note) return;
  const title = question.choices?.length > 2 ? '選択肢の見分け方・関連知識' : '見分け方・関連知識';
  container.append(el('h4', title), el('p', note));
}

function appendVocabularyExplanation(container, text) {
  const label = '【語構成・覚え方】';
  const marker = text.indexOf(label);
  if (marker < 0) {
    container.append(el('p', text));
    return;
  }
  const rationale = text.slice(0, marker).trim();
  if (rationale) container.append(el('p', rationale));
  const learning = text.slice(marker + label.length).trim();
  if (learning) container.append(el('h4', '語構成・覚え方'), el('p', learning));
}

function selfGradedAnswerForm(question, position, submit, unknown) {
  const form = el('form', null, 'stack');
  const fieldset = el('fieldset', null, 'exam-fields');
  const label = el('label', '解答');
  const input = el('input');
  input.type = 'text';
  input.value = session.drafts.get(position) ?? '';
  label.append(input);
  const hasExplanation = Boolean(question.explanation) && (activeSubject !== 'english' || question.kind === 'translation');
  const check = el('button', '解答を表示', 'primary');
  check.type = 'submit';
  const answerActions = el('div', null, 'answer-actions');
  answerActions.append(check, unknown);
  fieldset.append(el('legend', '記述式・自己採点'), label, answerActions);
  const example = el('section', null, 'explanation stack');
  example.hidden = true;
  if (question.integral) {
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = '例　(x²+1)/2 + C';
    fieldset.insertBefore(mathKeys(input,button,el),answerActions);
    solutionPanel(example,question,el);
  } else if (question.workbook) showWorkbookExplanation(example, question);
  else example.append(el('h3', '模範解答'), el('p', question.sampleAnswer, 'sample-answer'));
  if (hasExplanation) {
    example.append(el('h3', '解説'));
    appendVocabularyExplanation(example, question.explanation);
    appendChemistryNote(example, question);
  }
  if (!question.workbook) appendCivicsNote(example, question);
  if (question.provenance) {
    const p = question.provenance;
    const detail = el('details', null, 'stack');
    detail.append(el('summary', '出典・参考資料'), el('p', '出典：' + p.originalSource),
      el('p', p.creationNote), el('p', '照合状況：' + p.verificationStatus));
    for (const ref of p.references ?? []) {
      const item = el('div', null, 'stack');
      const link = el('a', ref.name + (ref.locator ? ' — ' + ref.locator : ''));
      if (/^https?:\/\//.test(ref.url)) { link.href = ref.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      item.append(el('strong', ref.label), link);
      if (ref.topic) item.append(el('p', '関連内容：' + ref.topic, 'muted'));
      if (ref.relationship) item.append(el('p', ref.relationship, 'muted'));
      detail.append(item);
    }
    if (p.unresolvedReason) detail.append(el('p', p.unresolvedReason, 'muted'));
    example.append(detail);
  }
  // This section stays hidden until the learner explicitly reveals the model answer.
  const teaching=principleFor(seikeiPrinciples,question);
  if(teaching){const part=el('div');appendPrinciple(part,teaching,el);example.append(part);}
  const grades = el('div', null, 'controls');
  grades.append(button('正解として記録', () => submit(true)),
    button('不正解として記録', () => submit(false), 'secondary'));
  example.append(grades);
  input.addEventListener('input', () => {
    session.drafts.set(position, input.value);
    saveIntegralDraft();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (check.disabled) return;
    session.revealed.add(position);
    saveIntegralDraft();
    updateQuizTimer();
    input.disabled = true;
    check.disabled = true;
    grades.hidden = false;
    example.hidden = false;
    example.scrollIntoView({ block: 'nearest' });
  });
  if (question.integral && session.revealed.has(position)) {
    input.disabled = check.disabled = true;
    example.hidden = false;
  }
  form.append(fieldset, example);
  return { form, fieldset, showResult() { example.hidden = false; grades.hidden = true; } };
}

function choiceSetForm({ options, legend }, position, submit) {
  const form = el('form');
  const fieldset = el('fieldset', null, 'exam-fields');
  const entries = el('div', null, 'stack');
  const draft = session.drafts.get(position) ?? [];
  const inputs = choiceDisplayOrder(options).map(index => {
    const option = options[index];
    const label = el('label', null, 'choice set-choice');
    const input = el('input');
    input.type = 'checkbox';
    input.value = option;
    input.checked = draft.includes(option);
    label.append(input, el('span', option));
    entries.append(label);
    return input;
  });
  const check = el('button', '採点する', 'primary');
  check.type = 'submit';
  const selected = () => inputs.filter(input => input.checked).map(input => input.value);
  check.disabled = !draft.length;
  form.addEventListener('change', () => {
    const response = selected();
    session.drafts.set(position, response);
    check.disabled = !response.length;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const response = selected();
    if (response.length) submit(response);
  });
  fieldset.append(el('legend', legend ?? '該当する構造をすべて選ぶ'), entries, check);
  form.append(fieldset);
  return { form, fieldset };
}

function markSheetForm(fields, symbols, position, submit) {
  const form = el('form');
  const fieldset = el('fieldset', null, 'exam-fields');
  const rows = el('div', null, 'mark-sheet-slots');
  const keypad = el('div', null, 'mark-sheet-keypad');
  const announcement = el('p', null, 'muted');
  announcement.setAttribute('aria-live', 'polite');
  const response = fields.map((_, index) => session.drafts.get(position)?.[index] ?? '');
  const firstEmpty = response.indexOf('');
  let active = firstEmpty < 0 ? 0 : firstEmpty;
  const slots = fields.map(({ label }, index) => button(label, () => {
    active = index;
    refresh();
  }, 'secondary'));
  rows.append(...slots);
  const check = el('button', '採点する', 'primary');
  check.type = 'submit';
  for (const index of choiceDisplayOrder(symbols)) {
    const symbol = symbols[index];
    keypad.append(button(symbol, () => mark(symbol), 'secondary'));
  }
  keypad.append(button('消去', () => mark(''), 'secondary'));
  function mark(symbol) {
    response[active] = symbol;
    session.drafts.set(position, [...response]);
    if (symbol && active + 1 < slots.length) active += 1;
    refresh();
  }
  function refresh() {
    slots.forEach((slot, index) => {
      slot.textContent = fields[index].label + ' ' + (response[index] || '―');
      slot.setAttribute('aria-pressed', String(index === active));
    });
    announcement.textContent = fields[active].label + ' にマークする';
    check.disabled = response.includes('');
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!response.includes('')) submit([...response]);
  });
  fieldset.append(el('legend', '解答欄'), rows, announcement, keypad, check);
  form.append(fieldset);
  refresh();
  return { form, fieldset };
}

function examPassage(reference, heading, sourceLink) {
  const reader = el('section', null, 'exam-passage');
  const title = el('h3', '問題文');
  const source = new URL(reference.url);
  const page = new URLSearchParams(source.hash.slice(1)).get('page');
  const frame = el('iframe');
  frame.title = heading + 'の問題文';
  const links = el('div', null, 'exam-passage-links');
  links.append(sourceLink);
  reader.append(title, frame, links);
  if (!page) {
    frame.src = source.href;
    return reader;
  }

  const pdf = new URL(source);
  pdf.hash = 'page=' + page + '&view=FitH';
  source.hash = '';
  const webViewer = new URL('https://docs.google.com/gview');
  webViewer.search = new URLSearchParams({ embedded: 'true', url: source.href });
  const pageHint = el('p', '', 'muted');
  reader.insertBefore(pageHint, frame);
  let web = !navigator.pdfViewerEnabled;
  const toggle = button('', () => {
    web = !web;
    setViewer();
  }, 'secondary');
  links.append(toggle);

  function setViewer() {
    frame.src = web ? webViewer.href : pdf.href;
    pageHint.textContent = web
      ? 'PDFの ' + page + ' ページ目を表示してください。'
      : 'PDFの ' + page + ' ページ目から表示します。';
    toggle.textContent = web ? 'PDF表示に切り替える' : 'ブラウザ表示に切り替える';
  }

  setViewer();
  return reader;
}

function bookletReader(question) {
  const { id, page, intro } = question.booklet;
  const { pages, url, subject = '政治・経済' } = booklets.get(id);
  let current = page;
  const reader = el('section', null, 'booklet-reader stack');
  const image = el('img', null, 'booklet-page');
  const zoom = el('a', null, 'booklet-zoom');
  zoom.target = '_blank';
  zoom.rel = 'noopener';
  zoom.setAttribute('aria-label', '問題冊子の表示ページを拡大');
  zoom.append(image);

  const [pageLabel, pageField] = select('冊子のページ',
    Array.from({ length: pages }, (_, index) => [String(index + 1), (index + 1) + ' / ' + pages]), String(page));
  const previous = button('前のページ', () => showPage(current - 1), 'secondary');
  const next = button('次のページ', () => showPage(current + 1), 'secondary');
  const goToQuestion = button('設問のページに戻る', () => showPage(page), 'secondary');
  pageField.addEventListener('change', () => showPage(Number(pageField.value)));
  const controls = el('div', null, 'booklet-controls');
  controls.append(previous, pageLabel, next);
  const links = el('div', null, 'exam-passage-links');
  const original = el('a', '元の問題冊子（PDF）');
  original.target = '_blank';
  original.rel = 'noopener';
  const jumpLinks = el('div', null, 'exam-passage-links');
  jumpLinks.append(button('大問の冒頭を読む', () => showPage(intro), 'secondary'), goToQuestion);
  links.append(original);
  reader.append(controls, jumpLinks, zoom, links);
  showPage(page);
  return reader;

  function showPage(number) {
    current = number;
    const asset = './exam-booklets/' + id + '/' + current + '.webp';
    image.src = asset;
    image.alt = subject + ' 問題冊子 ' + current + 'ページ';
    zoom.href = asset;
    original.href = url + '#page=' + current;
    pageField.value = String(current);
    previous.disabled = current === 1;
    next.disabled = current === pages;
    goToQuestion.hidden = current === page;
  }
}

function showBookletExplanation(container, question) {
  const official = el('a', '正答表（PDF）');
  official.href = booklets.get(question.booklet.id).answerUrl;
  official.target = '_blank';
  official.rel = 'noopener';
  const links = el('div', null, 'exam-passage-links');
  const note = question.answerNote;
  container.append(el('h3', '解説'));
  if (note?.lesson) {
    const lesson = el('div', null, 'math-lesson stack');
    lesson.setAttribute('aria-live', 'polite');
    lesson.append(el('p', '解説を読み込んでいます。', 'muted'));
    container.append(lesson);
    loadMathLesson(lesson, note);
  } else if (note?.summary) {
    for (const paragraph of note.summary.split('\n')) container.append(el('p', paragraph));
  } else {
    container.append(el('p', 'この設問の解説は準備中です。', 'muted'));
  }
  if (note?.quote) {
    const quote = el('blockquote', note.quote, 'booklet-quote');
    if (note.url) quote.cite = note.url;
    if (note.name) quote.append(el('footer', note.name));
    container.append(quote);
  }
  if (note?.update) container.append(el('p', note.update.text));
  links.append(official);
  container.append(links);
  container.hidden = false;
}

const mathLessons = new Map();

async function loadMathLesson(container, { lesson, chapters }) {
  try {
    if (!mathLessons.has(lesson)) {
      const pending = fetch('./math-explanations/' + lesson + '.json?v=1').then(response => {
        if (!response.ok) throw new Error('Could not load math explanation');
        return response.json();
      });
      mathLessons.set(lesson, pending);
    }
    const content = await mathLessons.get(lesson);
    const body = el('div', null, 'math-lesson-body');
    // These fragments are generated and sanitized before publication.
    body.innerHTML = chapters.map(index => content[index]).join('');

    const credit = el('p', '原作 ', 'explanation-notice math-lesson-credit');
    const source = el('a', 'おおぞらラボ（かるちる）');
    const [year, page] = lesson.split('/');
    source.href = 'https://www.ozl.jp/dnk/' + year + 'tui/' + page + '.html';
    const license = el('a', 'CC BY-SA 4.0');
    license.href = 'https://creativecommons.org/licenses/by-sa/4.0/deed.ja';
    for (const link of [source, license]) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    credit.append(source, ' · ', license, ' · 解説を抜粋し、表示用に整形');
    container.replaceChildren(body, credit);
  } catch {
    mathLessons.delete(lesson);
    container.replaceChildren(el('p', '解説を読み込めませんでした。', 'muted'),
      button('解説を再読み込み', () => loadMathLesson(container, { lesson, chapters }), 'secondary'));
  }
}

function showQuestionExplanation(explanation, question, original, english = false) {
  const note = english ? englishExplanation(question, original) : original;
  const imageOnly = question.kind === 'source';
  const hasAnswerDisagreement = Number.isInteger(note?.analysisChoice);
  if (note) {
    explanation.replaceChildren(el('h3', '解説'));
    if (note.quality === 'image') {
      explanation.append(el('p', 'この問題の訳や詳しい理由は、原文を判読できた範囲でのみ表示します。', 'explanation-notice'));
    } else if (note.quality === 'auto') {
      explanation.append(el('p', '自動生成の学習補足', 'explanation-notice'));
    }
    if (note.point) {
      const point = el('div', null, 'stack');
      point.append(el('h4', '判断のポイント'));
      appendVocabularyExplanation(point, note.point);
      explanation.append(point);
    }
    if (note.review) {
      explanation.append(el('p', '教材との照合メモ　' + note.review, 'explanation-notice'));
    }
    const details = el('dl', null, 'explanation-details');
    const translationLabel = hasAnswerDisagreement && note.alternatives ? '解説での解答を入れた和訳' : '和訳';
    for (const [label, text] of [['語句の意味', note.words], [translationLabel, note.translation]]) {
      if (text) details.append(el('dt', label), el('dd', text));
    }
    if (details.childElementCount) explanation.append(details);
    const reasons = el('ul', null, 'reason-list');
    const choices = [...note.reasons.entries()];
    if (english && Number.isInteger(question.answer)) {
      choices.sort(([a], [b]) => Number(b === question.answer) - Number(a === question.answer));
    }
    for (const [i, reason] of choices) {
      const item = el('li', null, i === question.answer ? 'reason-correct' : '');
      const choice = imageOnly ? note.choices?.[i] ?? question.choices[i] : question.choices[i];
      const mark = hasAnswerDisagreement
        ? (i === question.answer ? '登録済みの解答' : i === note.analysisChoice ? '解説での解答' : '')
        : (i === question.answer ? '正解' : '不正解');
      const caption = el('div', null, 'reason-caption');
      caption.append(el('strong', choice));
      if (mark) caption.append(el('span', mark, 'reason-tag'));
      item.append(caption);
      const alternative = note.alternatives?.[i];
      if (alternative) {
        const example = el('blockquote', null, 'choice-example');
        const sentence = el('p', alternative.sentence);
        sentence.lang = 'en';
        example.append(sentence);
        if (alternative.translation && (!english || i === question.answer || i === note.analysisChoice)) {
          const translation = el('p', null, 'choice-translation');
          if (alternative.machineTranslation) translation.append(el('span', '訳の目安', 'muted'));
          translation.append(alternative.translation);
          example.append(translation);
        }
        item.append(example);
      }
      item.append(el('p', alternative?.reason ?? reason));
      reasons.append(item);
    }
    if (reasons.childElementCount) {
      if (english && reasons.childElementCount > 1 && !hasAnswerDisagreement) {
        const [answer, ...distractors] = [...reasons.children];
        const wrong = el('details');
        wrong.append(el('summary', note.matching ? 'ほかの語句の意味' : 'ほかの選択肢が合わない理由'));
        if (note.alternatives) wrong.append(el('p', '各選択肢を入れた文です。正しい英文とは限りません。', 'muted'));
        const alternatives = el('ul', null, 'reason-list');
        alternatives.append(...distractors);
        wrong.append(alternatives);
        if (note.point && note.focused) {
          // The reviewed rationale takes precedence over an older, conflicting one.
          if (note.alternatives?.[question.answer]) {
            const example = answer.querySelector('.choice-example');
            const caption = answer.querySelector('.reason-caption');
            answer.replaceChildren(...[caption, example].filter(Boolean));
            explanation.append(reasons);
          }
        } else {
          explanation.append(reasons);
        }
        explanation.append(wrong);
      } else {
        explanation.append(reasons);
      }
    }
    explanation.hidden = false;
  } else if (!question.explanation && !question.booklet) {
    explanation.replaceChildren(el('p', 'この問題の詳しい解説は準備中です。', 'muted'));
    explanation.hidden = false;
  }
}

const diagrams = {
  globe: { instruction: 'Fill in the blanks.', alt: '地球儀の図。引き出し線と空欄 (11)〜(17) がある。' },
  body: { instruction: 'Match each part with its name.', alt: '全身の図。体の各部に番号 (1)〜(12) が付いている。' },
  face: { instruction: 'Match each part with its name.', alt: '顔の図。顔の各部に番号 (13)〜(20) が付いている。' },
};

function recordQuizAnswer(question, position, response, correct) {
  const principle=principleFor(seikeiPrinciples,question);
  if(question.choicePractice)(session.principleSnapshots??=new Map()).set(position,{id:question.id,key:statementKey(question),text:principle});
  (session.answeredVersions ??= new Map()).set(position,principle?{...question,seikeiPrinciple:principle}:question);
  session.answers.set(position, response);
  session.outcomes.set(position, correct);
  updateQuizTimer();
  record(question, correct, Math.round(session.solveTime.get(position) ?? 0));
  session.correct += Number(correct);
  if (!correct) session.missed.push(question);
}

function showDiagramQuiz(question, moveFocus) {
  const { questions, position, title, answers, drafts } = session;
  const { instruction, alt } = diagrams[question.diagram];
  let first = position;
  let end = position + 1;
  while (questions[first - 1]?.diagram === question.diagram) first -= 1;
  while (questions[end]?.diagram === question.diagram) end += 1;
  const originals = questions.slice(first, end);
  const group = originals.map(effectiveQuestion);
  const graded = group.every((_, index) => answers.has(first + index));

  const body = el('div', null, 'roomy quiz-page');
  const startNumber = group[0].number;
  const endNumber = group.at(-1).number;
  const range = group.length > 1 && group.length === endNumber - startNumber + 1
    ? startNumber + '〜' + endNumber : group.map(item => item.number).join('・');
  const context = el('p', titlesByQuestion.get(question.id) + ' · 問題 ' + range, 'muted');
  if (!graded && !session.fromProgress && !session.reviewFromResults) context.append(' ', skipControl(end - position));
  const prompt = el('h2', instruction, 'prompt');
  prompt.lang = 'en';
  const progress = quizProgress();
  const figure = el('img', null, 'matching-diagram');
  figure.src = './question-diagrams/' + question.diagram + '.svg';
  figure.alt = alt;

  const terms = el('ol', null, 'diagram-terms');
  terms.type = 'a';
  terms.lang = 'en';
  terms.setAttribute('aria-label', '選択肢');
  terms.append(...question.choices.map(choice => el('li', choice)));

  const form = el('form', null, 'stack');
  const worksheet = el('div', null, 'diagram-worksheet');
  const sheet = el('fieldset', null, 'diagram-sheet');
  sheet.append(el('legend', '解答欄'));
  const rows = el('div', null, 'diagram-rows');
  const symbols = question.choices.map((_, index) => String.fromCharCode(97 + index));
  const choices = [['', '―'], ...symbols.map((symbol, index) => [String(index), symbol]), ['-1', '分からない']];
  const fields = group.map((item, index) => {
    const key = first + index;
    const [label, field] = select(String(item.number), choices, String(answers.get(key) ?? drafts.get(key) ?? ''));
    field.setAttribute('aria-label', '問題 ' + item.number + ' の解答');
    field.required = true;
    field.disabled = graded;
    field.addEventListener('change', () => drafts.set(key, field.value));
    if (graded) label.dataset.result = (session.outcomes.get(key) ?? answers.get(key) === item.answer) ? 'correct' : 'wrong';
    rows.append(label);
    return field;
  });
  sheet.append(rows);
  worksheet.append(figure, terms, sheet);
  form.append(worksheet);
  const results = el('div', null, 'stack diagram-results');
  if (graded) {
    const correct = group.filter((item, index) => session.outcomes.get(first + index) ?? answers.get(first + index) === item.answer).length;
    const result = el('p', correct + ' / ' + group.length + '問正解', 'feedback');
    result.setAttribute('role', 'status');
    results.append(result);
    for (const [index, item] of group.entries()) {
      const detail = el('details');
      if (session.reviewFromResults && first + index === position) detail.open = true;
      const wasCorrect = session.outcomes.get(first + index) ?? answers.get(first + index) === item.answer;
      const mark = wasCorrect ? '正解' : '不正解';
      detail.append(el('summary', item.number + '　' + mark + ' · ' + symbols[item.answer] + '. ' + item.choices[item.answer]));
      const explanation = el('section', null, 'explanation stack');
      showQuestionExplanation(explanation, item, item.note ?? explanations[item.id], activeSubject === 'english');
      appendPrinciple(explanation,principleFor(seikeiPrinciples,item),el);
      detail.append(explanation);
      const edit = answerEditButton(originals[index], item);
      if (edit) {edit.setAttribute('aria-label', '問題 ' + item.number + ' の解答を編集');detail.append(edit);}
      if (wasCorrect) detail.append(reviewButton(item, progress.refresh));
      results.append(detail);
    }
  } else {
    const grade = el('button', '答え合わせ', 'primary');
    grade.type = 'submit';
    form.append(grade);
    form.addEventListener('submit', event => {
      event.preventDefault();
      group.forEach((item, index) => {
        const key = first + index;
        const response = Number(fields[index].value);
        recordQuizAnswer(item, key, response, item.answer === response);
        drafts.delete(key);
      });
      if (!questions[end] || titlesByQuestion.get(questions[end].id) !== titlesByQuestion.get(question.id)) {
        void requestSync();
      }
      showQuiz(false);
      const result = app.querySelector('.diagram-results [role="status"]');
      result.tabIndex = -1;
      result.focus();
    });
  }

  const card = panel(context, progress.view, prompt, form, results);
  card.classList.add('quiz-card');
  if (question.source) card.append(questionImage(question, false));
  const actions = el('div', null, 'quiz-actions');
  if (session.fromProgress) actions.append(progressReturn());
  else if (session.reviewFromResults) actions.append(...resultNavigation());
  else {
    if (first > 0) actions.append(button('前の問題', () => moveQuiz(first - position - 1), 'secondary'));
    if (graded) {
      const next = end === questions.length ? '結果を見る' : '次の問題';
      actions.append(button(next, () => moveQuiz(end - position)));
    }
  }
  actions.hidden = !actions.childElementCount;
  body.classList.toggle('has-quiz-actions', !actions.hidden);
  body.append(heading(title), card, actions);
  render(body, moveFocus);
}

const answerOverrideKey = 'review-test-app:answer-overrides:v1';
function personalAnswer(question) {
  try {
    const saved = JSON.parse(localStorage.getItem(answerOverrideKey) || '{}');
    return Object.hasOwn(saved, question.id) ? saved[question.id] : null;
  } catch { return null; }
}
function effectiveQuestion(question) {
  if(question.originalQuestion?.choiceVariant||question.matching)return question;
  const value = personalAnswer(question);
  if (!value) return question;
  if (value.type === 'choice' && Number.isInteger(value.answer) && question.choices?.[value.answer] != null)
    return {...question, answer: value.answer};
  if (value.type === 'set' && Array.isArray(value.answers) && question.choiceSet)
    return {...question, choiceSet: {...question.choiceSet, answers: value.answers}};
  if (value.type === 'fields' && Array.isArray(value.answers) && question.answerFields?.length === value.answers.length)
    return {...question, answerFields: question.answerFields.map((field,i)=>({...field,answer:value.answers[i]})), answerVariants: []};
  if (value.type === 'sample' && typeof value.answer === 'string' && question.sampleAnswer)
    return {...question, sampleAnswer:value.answer};
  return question;
}
function answerEditButton(original, question) {
  if(question.originalQuestion?.choiceVariant||question.matching)return null;
  if (question.structure || question.integral || question.chunks || question.practiceVariant) return null;
  const type = question.choiceSet ? 'set' : question.answerFields ? 'fields' : question.choices ? 'choice'
    : question.sampleAnswer && !question.workbook ? 'sample' : null;
  if (!type) return null;
  const open = button('✎', () => {
    const dialog = el('dialog', null, 'panel stack section-start');
    const title = el('h2', '解答を編集');
    dialog.setAttribute('aria-label', '解答を編集');
    const form = el('form', null, 'stack');
    const inputList = [];
    const field = (label, control) => {
      const wrapper = el('label', label);
      wrapper.append(control);
      form.append(wrapper);
      inputList.push(control);
    };
    if (type === 'choice') {
      const select = el('select');
      for (const index of choiceDisplayOrder(question.choices, question.choiceLabels)) {
        select.append(new Option(seikeiChoiceLabel(question, question.choices[index]), String(index)));
      }
      select.value = String(question.answer);
      field('正解の選択肢', select);
    } else if (type === 'set') {
      const options = question.choiceSet.choices ?? question.choiceSet.options;
      if (!Array.isArray(options) || !options.every(x=>typeof x === 'string')) return;
      for (const index of choiceDisplayOrder(options)) {
        const option = options[index];
        const input = el('input');
        input.type = 'checkbox'; input.value = option; input.checked = question.choiceSet.answers.includes(option);
        field(option, input);
      }
    } else if (type === 'fields') for (const entry of question.answerFields) {
      const input = el(question.markSymbols ? 'select' : 'input');
      if (question.markSymbols) for (const symbol of question.markSymbols)
        input.append(new Option(symbol, symbol));
      input.value = entry.answer; input.required = true;
      field(entry.label || '正解', input);
    } else {
      const input = el('textarea'); input.rows = 4; input.value = question.sampleAnswer; input.required = true;
      field('模範解答', input);
    }
    const status = el('p', '', 'feedback');
    status.setAttribute('role','status');
    const save = value => {
      try {
        const data = JSON.parse(localStorage.getItem(answerOverrideKey) || '{}');
        if (value) Object.defineProperty(data, original.id, {value, enumerable:true, configurable:true});
        else delete data[original.id];
        localStorage.setItem(answerOverrideKey, JSON.stringify(data));
      } catch { status.textContent = 'この端末に保存できませんでした。'; return; }
      dialog.close();
      showQuiz(false);
    };
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = inputList.map(input=>input.value.trim());
      if (type === 'set') {
        const answers = inputList.filter(input=>input.checked).map(input=>input.value);
        if (!answers.length) {status.textContent='正解を1つ以上選んでください。';return;}
        save({type,answers});
      } else if (type === 'fields') {
        if (values.some(value=>!value)) {status.textContent='すべての解答欄を入力してください。';return;}
        save({type,answers:values});
      } else if (type === 'choice') save({type,answer:Number(values[0])});
      else if (values[0]) save({type,answer:values[0]});
    });
    const submit = el('button', '保存', 'primary'); submit.type = 'submit';
    form.append(el('p', '変更はこのブラウザーにだけ保存されます。過去の正誤記録や公開問題集は変わりません。','muted'), status,
      submit, button('元の解答に戻す', () => save(null), 'secondary'),
      button('キャンセル', () => dialog.close(), 'secondary'));
    dialog.append(title,form);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
  }, 'secondary paper-result-edit');
  open.title = '解答を編集'; open.setAttribute('aria-label','解答を編集');
  Object.assign(open.style, {minWidth:'32px', minHeight:'32px', padding:'2px 6px', lineHeight:'1'});
  return open;
}

function showQuiz(moveFocus) {
  const { questions, position, title, answers } = session;
  const original = questions[position];
  if (!original) return showSummary(moveFocus);
  if (original.diagram) return showDiagramQuiz(original, moveFocus);
  const question = effectiveQuestion(original);
  const imageOnly = question.kind === 'source';
  const { answerFields, choiceSet } = question;
  const selfGraded = question.sampleAnswer || (question.workbook && !question.choices && !answerFields);
  const answerSets = answerFields && [answerFields.map(({ answer }) => answer), ...(question.answerVariants ?? [])];
  const isCorrect = response => question.matching ? slotMatches(response,question.answerFields) : question.structure ? equivalent(response, question.structure)
    : selfGraded ? response === true : choiceSet
    ? Array.isArray(response) && response.length === choiceSet.answers.length
      && choiceSet.answers.every(answer => response.includes(answer))
    : answerSets
    ? answerSets.some(expected => matchesAnswerFields(response, expected, question.unorderedFields ?? question.unorderedAnswers, answerFields))
    : question.answer === response;

  const body = el('div', null, 'roomy quiz-page');
  const progress = quizProgress();
  const number = question.number ? ' · 問題 ' + question.number : '';
  const sourcePage = question.sourcePages ? ' · ' + question.sourcePages : question.workbook ? ' · 冊子' + question.workbook.page + 'ページ' : '';
  const context = el('p', titlesByQuestion.get(question.id) + number + sourcePage + ' · ' + (position + 1) + ' / ' + questions.length + '問', 'muted');
  const skip = skipControl(1);
  if (!session.fromProgress && !session.reviewFromResults && !answers.has(position)) context.append(' ', skip);
  const prompt = el('h2', null, 'prompt');
  if (!imageOnly) prompt.lang = question.language ?? (question.kind === 'body' ? 'ja' : 'en');
  if (question.kanbunNotation && renderKanbunPrompt(prompt,question)) {
    // Only the excerpt is vertical; instructions and grading remain unchanged.
  } else if (question.kind === 'meaning') {
    const [before, target, after] = question.prompt.split(/\[([^\]]+)\]/);
    prompt.append(before, el('strong', target), after || '');
  } else {
    prompt.textContent = question.choicePractice ? readableSeikeiText(withSeikeiYear(seikeiDisplayedQuestion(question).statement,question)) : question.prompt;
    if(question.choicePractice)prompt.classList.add('seikei-readable');
  }
  const options = el('div', null, 'choices');
  options.setAttribute('aria-label', '選択肢');
  const workbookTrueFalse = question.workbook && question.kind === 'true-false';
  if (workbookTrueFalse) options.classList.add('workbook-marks');
  if (question.kind === 'exam-mark' || question.booklet) options.classList.add('exam-symbols');
  const feedback = el('p', '', 'feedback');
  feedback.setAttribute('role', 'status');
  const explanation = el('section', null, 'explanation stack');
  explanation.hidden = true;
  const review = el('div');
  review.hidden = true;
  const actions = el('div', null, 'quiz-actions');
  actions.hidden = !session.fromProgress && position === 0 && !answers.has(position);
  body.classList.toggle('has-quiz-actions', !actions.hidden);
  const previous = button('前の問題', () => moveQuiz(-1), 'secondary');
  previous.hidden = position === 0;
  const next = session.fromProgress ? progressReturn() : button(position + 1 === questions.length ? '結果を見る' : '次の問題', () => moveQuiz(1));
  next.hidden = !session.fromProgress && !answers.has(position);
  actions.append(previous, next);
  function showAnswer(response) {
    skip.hidden = true;
    const correct = session.outcomes.get(position) ?? isCorrect(response);
    choices.forEach((choiceButton, choiceIndex) => {
      choiceButton.disabled = true;
      if (choiceIndex === question.answer) choiceButton.classList.add('is-correct');
      else if (choiceIndex === response) choiceButton.classList.add('is-wrong');
    });
    if (written) written.fieldset.disabled = true;
    written?.showResult?.();
    unknown.disabled = true;
    if (response === -1) unknown.classList.add('is-wrong');
    progress.refresh();
    const note = question.note ?? explanations[question.id];
    const unordered = question.unorderedFields?.map(index => answerFields[index].label).join('・');
    const orderNote = unordered ? '（' + unordered + 'は順不同）' : question.unorderedAnswers ? '（順不同）' : '';
    const choice = question.compound ?? question.sampleAnswer ?? (choiceSet ? choiceSet.answers.join(' / ') : answerFields
      ? answerSets.map(expected => expected.join(' / ')).join(' または ') + orderNote
      : question.choices?.[question.answer]);
    const correctLabel = question.matching ? question.answerFields.map(f => f.label + '：' + f.answer).join(' ／ ') : imageOnly && note?.choices?.[question.answer] ? choice + ' ' + note.choices[question.answer] : choice;
    const hasAnswerDisagreement = Number.isInteger(note?.analysisChoice);
    if (question !== original) context.title = 'この端末で編集した解答を使用';
    const result = selfGraded ? (correct ? '正解として記録しました。' : '不正解として記録しました。') : hasAnswerDisagreement
      ? (correct ? '登録済みの解答と一致。' : '登録済みの解答は「' + correctLabel + '」です。')
      : (correct ? '正解' : '不正解。正解は「' + correctLabel + '」です。');
    const extendedExplanation = !selfGraded && (chemistryNotes.has(question.id) || civicsNotes.has(question.id));
    feedback.textContent = !extendedExplanation && !selfGraded && !question.applied && question.explanation && activeSubject !== 'english' ? result + ' ' + withSeikeiYear(question.explanation,question) : result;
    feedback.dataset.result = correct ? 'correct' : 'wrong';
    feedback.hidden = false;
    if (premiseDetails) premiseDetails.hidden = false;
    review.replaceChildren(...(correct ? [reviewButton(question, progress.refresh)] : []));
    review.hidden = !correct;
    if (question.workbook) {
      if (!selfGraded) {
        showWorkbookExplanation(explanation, question);
        explanation.hidden = false;
      }
    } else if (question.booklet) {
      showBookletExplanation(explanation, question);
      appendCivicsNote(explanation, question);
    } else if ((extendedExplanation || question.applied) && (question.explanation || question.matching)) {
      explanation.replaceChildren(el('h3', '解説'));
      // The inherited gold-option explanation describes a different response format.
      // For grouped questions explain every field instead, without the old verdict.
      if (!question.matching && question.explanation) explanation.append(el('p', withSeikeiYear(question.explanation,question)));
      if (question.choicePractice) {
        const source = question.choicePractice; explanation.append(seikeiFeedback(question,response,correct,el));
        const textbook=seikeiTextbookReview(question,el);if(textbook)explanation.append(textbook);
        const refs=importanceSources(question,el);if(refs)explanation.append(refs);
        if (source.url) {
          const link = el('a', source.label);
          link.href = source.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          explanation.append(link);
          if (/^\.\/exam-booklets\/20\d{2}-(?:main|follow)\/\d+\.webp$/.test(source.pageAsset)) {
            const pageLink = el('a', '照合済みの原本ページ画像');
            pageLink.href = source.pageAsset;
            pageLink.target = '_blank';
            pageLink.rel = 'noopener noreferrer';
            explanation.append(pageLink);
          }
        } else {
          explanation.append(el('p', source.label, 'muted'));
        }
      }
      appendChemistryNote(explanation, question);
      appendCivicsNote(explanation, question);
      explanation.hidden = false;
      if (question.structure) explanation.prepend(el('strong', '正解の構造　' + question.compound), solution(question.structure));
    }
    else if (!question.integral && question.kind !== 'translation' && !question.provenance) showQuestionExplanation(explanation, question, note, activeSubject === 'english');
    const textbook=!question.choicePractice&&seikeiTextbookReview(question,el);
    if(textbook){explanation.append(textbook);explanation.hidden=false;}
    const reference=publicWorkbookReview(question,publicWorkbookRefIds,el);
    if(reference){explanation.append(reference);explanation.hidden=false;}
    if(!selfGraded)appendPrinciple(explanation,roundPrinciple(question,position),el);
    actions.hidden = false;
    next.hidden = false;
    body.classList.add('has-quiz-actions');
    if (edit) edit.hidden = false;
  }

  function submit(response) {
    if (answers.has(position)) return;
    recordQuizAnswer(question, position, response, isCorrect(response));
    saveIntegralDraft();
    if (!question.chunks && Array.isArray(response)) session.drafts.set(position, response);
    document.querySelector('#storage-warning').hidden = !storageFailed;
    showAnswer(response);
    const upcoming = questions[position + 1];
    if (!upcoming || titlesByQuestion.get(upcoming.id) !== titlesByQuestion.get(question.id)) {
      void requestSync();
    }
    feedback.tabIndex = -1;
    feedback.focus({ preventScroll: true });
    feedback.scrollIntoView({ block: 'nearest' });
  }

  const choices = (question.choices ?? []).map((choice, index) => {
    const pick = button(null, () => submit(index), 'choice');
    const letter = el('span', question.choiceLabels?.[index] ?? String.fromCharCode(65 + index), 'choice-letter');
    letter.setAttribute('aria-hidden', 'true');
    const choiceText = el('span', seikeiChoiceLabel(question,choice));
    if (/^[\x20-\x7e]+$/.test(choice)) choiceText.lang = 'en';
    if (!question.choicePractice && !workbookTrueFalse && question.kind !== 'exam-mark' && !question.booklet && (!imageOnly || choice !== letter.textContent)) pick.append(letter);
    pick.append(choiceText);
    return pick;
  });
  const unknown = button('分からない', () => submit(-1), 'secondary unknown');
  const written = question.structure
    ? structureEditor(session.drafts.get(position), graph => session.drafts.set(position, graph), submit)
    : selfGraded
    ? selfGradedAnswerForm(question, position, submit, unknown)
    : choiceSet
    ? choiceSetForm(choiceSet, position, submit)
    : question.markSymbols
      ? markSheetForm(answerFields, question.markSymbols, position, submit)
    : question.chunks ? reorderForm(question, position, submit)
    : question.matching ? matchingForm(question,position,submit,session,el) : answerFields && examAnswerForm(answerFields, position, submit);
  options.append(...choiceDisplayOrder(question.choices ?? [], question.choiceLabels).map(index => choices[index]));
  feedback.hidden = true;
  const premiseDetails = question.premise ? el('details') : null;
  if (premiseDetails) {
    premiseDetails.append(el('summary', '特定した物質・構造を確認'), el('p', question.premise));
    premiseDetails.hidden = true;
  }
  const edit = answerEditButton(original, question);
  if (edit) edit.hidden = true;
  if (answers.has(position)) showAnswer(answers.get(position));
  if(question.importance){const b=el('span','重要度 '+question.importance,'difficulty');b.title=importanceLabel[question.importance];context.prepend(b,' ')}
  if (question.difficulty) context.prepend(chemistryBadge(question));
  const questionHeader = el('div', null, 'controls');
  const examYear=seikeiExamYear(question);
  if(examYear)context.prepend(examYear+'年度 · ');
  questionHeader.append(context);
  if (edit) questionHeader.append(edit);
  const card = panel(questionHeader, progress.view);
  card.classList.add('quiz-card');
  const instruction = question.practiceVariant && !session.fromProgress
    ? '文ごとに正誤を判定してください。同じ原題からの問題でも、正しい文や誤った文の数は練習ごとに変わります。'
    : question.instruction ?? instructions[question.kind];
  if (instruction) card.append(el('p', instruction, 'muted'));
  if(question.choicePractice){
    appendSeikeiDisplayedContext(card,question,seikeiDisplayedQuestion(question));
  }
  if (question.integral) {
    card.append(formula(question,0,el));
    if (session.integralRun) card.append(button('中断して保存', () => {
      if (saveIntegralDraft()) location.hash = 'home';
    },'secondary'));
  } else if (!imageOnly) {
    if (question.premise && question.conditions?.length) {
      const conditions = el('div', null, 'stack');
      conditions.append(el('strong', '問題の条件'));
      for (const paragraph of question.conditions) conditions.append(el('p', paragraph));
      card.append(conditions);
    }
    card.append(prompt);
  }
  if (question.kind === 'affix') {
    const example = el('p');
    example.lang = 'en';
    const [before, word, after] = question.example.split(/\[([^\]]+)\]/);
    example.append(before, el('strong', word), after);
    if (question.showExample) card.append(example);
    else {
      const hint = el('details');
      hint.append(el('summary', '例文を見る'), example);
      card.append(hint);
    }
  }
  if (question.workbook) {
    prompt.classList.add('workbook-text');
    const { reviewPrompt, noScan } = question.workbook;
    if (reviewPrompt) card.append(el('p', '文字起こしに判読しにくい箇所があります。', 'muted'));
    if (!noScan) card.append(workbookReference(question, 'prompt', !question.workbook.hasPromptText));
  }
  if (question.figure) {
    const figure = el('img', null, 'question-figure');
    figure.src = './question-diagrams/' + question.figure.file + '.svg';
    figure.alt = question.figure.alt;
    card.append(figure);
  }
  if (!question.premise) for (const paragraph of question.conditions ?? []) card.append(el('p', paragraph));
  if (question.source) card.append(questionImage(question, imageOnly));
  if (question.booklet) card.append(bookletReader(question));
  if (question.reference) {
    const referenceLabel = question.practiceVariant
      ? question.reference.label.replace(/^出典/, '題材の出典')
      : question.reference.label;
    const reference = el('a', referenceLabel, 'muted');
    reference.href = question.reference.url;
    reference.target = '_blank';
    reference.rel = 'noopener noreferrer';
    const originalExam = question.kind === 'exam-mark' || question.kind === 'exam-written';
    card.append(originalExam ? examPassage(question.reference, question.prompt, reference) : reference);
  }
  if (question.structure) card.classList.add('structure-card');
  card.append(written ? written.form : options);
  if (!selfGraded) card.append(unknown);
  card.append(feedback, review, explanation);
  if (premiseDetails) card.append(premiseDetails);
  if (session.reviewFromResults) { actions.replaceChildren(...resultNavigation()); actions.hidden = false; body.classList.add('has-quiz-actions'); }
  body.append(heading(title), card, actions);
  render(body, moveFocus);
}

function archiveCompletedRound(status) {
  if (session.fromProgress) return;
  session.roundId ??= crypto.randomUUID();
  session.endedAt ??= Date.now();saveSeikei();
  const items = session.questions.map((base, index) => {
    const { originalQuestion, practiceVariant, choiceVariant, ...question } = session.answeredVersions?.get(index) ?? effectiveQuestion(base);
    if(!session.answeredVersions?.has(index)&&session.outcomes.has(index)){const text=roundPrinciple(question,index);if(text)question.seikeiPrinciple=text;}
    if(question.choicePractice)question.choiceDisplayAlternate=Boolean(originalQuestion?.choiceVariant);
    return { question, section:titlesByQuestion.get(base.id), response:session.answers.get(index), draft:session.drafts.get(index),
      outcome:session.outcomes.get(index) ?? null, review:Boolean(count(base).review?.marked),
      note:question.note ?? explanations[base.id], solveMs:Math.round(session.solveTime.get(index) ?? 0) };
  });
  const meta = {id:session.roundId, endedAt:session.endedAt, subject:session.roundSubject ?? activeSubject,
    title:session.title, total:items.length, correct:session.correct, attempted:session.outcomes.size,
    duration:elapsedQuizSeconds()};
  status.textContent = '演習結果を保存中…';
  saveRound(meta,items).then(() => {
    status.textContent = '成績に保存済み（この端末）';
    void requestRoundSync();
  },
    () => { status.textContent = '演習結果を保存できませんでした。ブラウザーの空き容量と保存設定を確認してください。'; });
}

const roundDate = date => new Date(date).toLocaleString('ja-JP',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const roundSubject = id => subjectBanks.find(s => s.id === id)?.title ?? id;
const roundLocation = (id, i) => { location.hash = 'round/' + id + (i === undefined ? '' : '/' + i); };
const roundSyncPreference = 'review-test-app:sync-rounds-in-tab:v1';
let roundSyncing;
let roundSyncRequested = false;
let roundSyncMessage = '';

function isRoundSyncEnabled() {
  try { return sessionStorage.getItem(roundSyncPreference) === 'yes'; }
  catch { return false; }
}
function setRoundSyncPreference(value) {
  try {
    if (value) sessionStorage.setItem(roundSyncPreference, 'yes');
    else sessionStorage.removeItem(roundSyncPreference);
  } catch {}
}
function reportRoundSync(message, listChanged = false) {
  roundSyncMessage = message;
  document.dispatchEvent(new CustomEvent('practice-round-sync', { detail: { listChanged } }));
}
function requestRoundSync() {
  if (!syncSettings() || !isRoundSyncEnabled()) return;
  roundSyncRequested = true;
  if (roundSyncing) return roundSyncing;
  roundSyncing = (async () => {
    try {
      while (roundSyncRequested) {
        roundSyncRequested = false;
        const settings = syncSettings();
        const active = () => {
          const current = syncSettings();
          return isRoundSyncEnabled() && current?.token === settings?.token &&
            current?.recoveryKey === settings?.recoveryKey;
        };
        if (!settings || !active()) return;
        reportRoundSync('演習結果を同期中…');
        try {
          const result = await syncRounds(settings, {listRounds, readRound, saveRoundIfMissing}, active);
          if (active() && result) reportRoundSync('演習結果を同期しました。', result.downloads > 0);
        } catch (error) {
          if (active()) reportRoundSync(error.message + ' この端末の演習結果は保持されています。');
        }
      }
    } finally { roundSyncing = null; }
  })();
  return roundSyncing;
}

function roundArchivePanel() {
  const details = el('details', null, 'panel score-section');
  details.append(el('summary', '過去の演習結果'));
  const list = el('div', null, 'stack');
  const actions = el('div', null, 'stack');
  const allow = el('input');
  allow.type = 'checkbox';
  allow.checked = isRoundSyncEnabled();
  const label = el('label');
  label.append(allow, document.createTextNode(' 過去の演習結果も同期する（解答・下書きを含む）'));
  const status = el('p', roundSyncMessage, 'muted');
  status.setAttribute('role', 'status');
  allow.addEventListener('change', () => {
    setRoundSyncPreference(allow.checked);
    allow.checked = isRoundSyncEnabled();
    if (allow.checked) void requestRoundSync();
    else status.textContent = '演習結果の同期をオフにしました。保存済みの結果は消えません。';
  });
  const now = button('演習結果を今すぐ同期', () => { void requestRoundSync(); }, 'secondary');
  actions.hidden = !syncSettings();
  now.hidden = !allow.checked;
  allow.addEventListener('change', () => { now.hidden = !allow.checked; });
  actions.append(label, el('p','オンにすると、この端末に保存済みの回も含めて公開GitHubリポジトリに暗号化して保存します。オフにしても保存済みのデータは削除されません。設定はこのタブ内だけ有効です。別端末でも同じ復号キーで接続してオンにしてください。','muted'), now, status);
  details.append(el('p','保存機能が追加される前の演習は、各問題の成績からは復元できません。','muted'),actions,list);
  async function fillList() {
    try {
      const rows = await listRounds();
      list.replaceChildren();
      if (!rows.length) list.append(el('p','保存された演習はまだありません。'));
      for (const row of rows) list.append(button(
        roundDate(row.endedAt) + '　' + roundSubject(row.subject) + '｜' + row.title + '　' + row.correct + ' / ' + row.total + '問正解 · ' + formatQuizDuration(row.duration),
        () => roundLocation(row.id),'secondary'));
    } catch { list.textContent = '演習結果を読み込めませんでした。'; }
  }
  details.addEventListener('toggle', () => { if (details.open) void fillList(); });
  const listen = event => {
    if (!details.isConnected) {
      document.removeEventListener('practice-round-sync', listen);
      return;
    }
    if (allow.checked) status.textContent = roundSyncMessage;
    if (details.open && event.detail.listChanged) void fillList();
  };
  document.addEventListener('practice-round-sync', listen);
  if (location.hash === '#stats-rounds') details.open = true;
  return details;
}

function archivedResponse(q,item) {
  if (item.outcome === null) return '未回答';
  const r=item.response;
  if (r === -1) return '分からない';
  if (typeof r === 'boolean') return item.draft || '（入力なし・自己採点）';
  if (Array.isArray(r)) return r.map((word,i) => (q.answerFields?.[i]?.label ? q.answerFields[i].label + '：' : '') +word).join(' ／ ');
  if (Number.isInteger(r)) return q.choices?.[r] ?? String(r);
  return typeof r === 'string' ? r : '';
}
function archivedModel(q) {
  return q.compound ?? q.sampleAnswer ?? q.workbook?.answerText ?? q.choiceSet?.answers?.join(' ／ ') ??
    q.answerFields?.map(f=>f.label+'：'+f.answer).join(' ／ ') ?? q.choices?.[q.answer] ?? '';
}

async function showArchivedRound(path,moveFocus) {
  const [,id,which] = path.split('/');
  const body = el('div',null,'roomy');
  const toStats = button('成績に戻る',()=>{location.hash='stats-rounds';},'secondary');
  try {
    const round = await readRound(id);
    if (location.hash !== '#'+path) return;
    if (!round) throw Error();
    const {items} = round;
    const wrong = items.flatMap((r,i)=>r.outcome===false?[i]:[]);
    const unanswered = items.flatMap((r,i)=>r.outcome===null?[i]:[]);
    const retryWrong = wrong.filter(i => !archivedQuestionIds.has(items[i].question.id));
    const retryUnanswered = unanswered.filter(i => !archivedQuestionIds.has(items[i].question.id));
    const marked = items.filter(r => r.review).length;
    const mark = item => (item.outcome===true?'○ 正解':item.outcome===false?'× 不正解':'未回答') + (item.review?' · 要復習':'');
    const retry = indexes => {
      if (!indexes.length) return;
      activeSubject=round.subject;
      sections=sectionsBySubject.get(activeSubject) ?? [];
      practiceScope=null;
      // Historical snapshots remain unchanged; practice uses the current bank if the ID still exists.
      const current=new Map(sections.flatMap(s=>s.questions.map(q=>[q.id,q])));
      const liveCivics=civicsSubjects.includes(round.subject)?currentCivicsChoices():null;
      const set=indexes.map(i=>current.get(items[i].question.id)??liveCivics?.get(items[i].question.id)).filter(Boolean);
      if(set.length){
        if(liveCivics&&set.every(q=>q.choicePractice)){
          activeSubject=chooseChoiceRoundSubject(round.subject,set);
          sections=sectionsBySubject.get(activeSubject)??[];
        }
        openQuiz(set,round.title+'（再練習）');
      }
      else alert('現在の問題集に該当する問題がないため、再練習はできません。過去の結果は引き続き確認できます。');
    };
    body.append(heading('過去の演習結果',roundDate(round.endedAt)+' · '+roundSubject(round.subject)+' · '+round.title));
    if(which === undefined) {
      const stats=panel(el('h2',rate({correct:round.correct,attempts:round.attempted})),
        el('p',round.correct+' / '+round.total+'問正解 · 未回答 '+unanswered.length+'問 · 要復習 '+marked+'問'),
        el('p','所要時間 '+formatQuizDuration(round.duration)));
      if(wrong.length) stats.append(button('誤答を順に見る（'+wrong.length+'問）',()=>roundLocation(id,wrong[0])));
      if(retryWrong.length) stats.append(button('誤答を再練習',()=>retry(retryWrong),'secondary'));
      if(retryUnanswered.length) stats.append(button('未回答を再練習',()=>retry(retryUnanswered),'secondary'));
      const list=el('ol',null,'results quiz-result-list');
      items.forEach((item,i)=>{
        const row=el('li',null,'quiz-result-row');
        row.append(el('span',(i+1)+'問目 · '+mark(item)+'　'+(item.question.choicePractice?historicalSeikeiDisplay(item.question).statement:(item.question.label||item.question.prompt||''))),
          button('問題を見る',()=>roundLocation(id,i),'secondary'));
        list.append(row);
      });
      body.append(stats,panel(el('h2','問題ごとの結果'),list),toStats);
    } else {
      if (!/^\d+$/.test(which) || !items[Number(which)]) throw Error();
      const i=Number(which),item=items[i],q=item.question;
      const review=panel(el('p',(i+1)+' / '+items.length+'問 · '+mark(item),'muted'),
        el('p',item.section || ''),el('p',q.instruction||'','muted'));
      if(seikeiExamYear(q))review.append(el('p',seikeiExamYear(q)+'年度出題','muted'));
      const displayed=historicalSeikeiDisplay(q);
      if(q.choicePractice)appendSeikeiDisplayedContext(review,q,displayed);
      for(const condition of q.conditions ?? []) review.append(el('p',condition));
      const savedPrompt=el('h2',withSeikeiYear(displayed.statement,q),'prompt');
      if(q.kanbunNotation)renderKanbunPrompt(savedPrompt,q);
      review.append(savedPrompt);
      if(q.example) review.append(el('p',q.example));
      if(q.source) review.append(questionImage(q,q.kind==='source'));
      if(q.integral) review.append(formula(q,0,el));
      if(q.booklet && /^[\w-]+$/.test(q.booklet.id) && Number.isInteger(q.booklet.page)){
        const img=el('img',null,'booklet-page'); img.src='./exam-booklets/'+q.booklet.id+'/'+q.booklet.page+'.webp';img.alt='出題時の冊子 '+q.booklet.page+'ページ';review.append(img);
      }
      if(q.workbook && !q.workbook.noScan) review.append(workbookReference(q,'prompt'));
      if(q.figure || q.diagram){
        const img=el('img',null,'question-figure');img.src='./question-diagrams/'+(q.diagram ?? q.figure.file)+'.svg';img.alt=q.figure?.alt??'問題の図';review.append(img);
      }
      if(q.matching) for(const field of q.answerFields ?? []) {
        const symbols=field.symbols??[];
        review.append(el('p',field.label+'：'+choiceDisplayOrder(symbols).map(index=>symbols[index]).join(' ／ ')));
      }
      if(q.chunks) review.append(el('p','語群：'+q.chunks.join(' / ')));
      const archivedChoices=q.choices ?? q.choiceSet?.options ?? [];
      for(const index of choiceDisplayOrder(archivedChoices,q.choiceLabels)) review.append(el('p',seikeiChoiceLabel(q,archivedChoices[index])));
      review.append(el('h3','当時の解答'),el('p',archivedResponse(q,item)));
      if(q.structure && item.response?.atoms) review.append(solution(item.response));
      review.append(el('h3','模範解答'),el('p',archivedModel(q)));
      if(q.structure) review.append(solution(q.structure));
      if(q.integral) solutionPanel(review,q,el);
      const reason=q.explanation ?? q.answerNote?.summary ?? item.note?.summary;
      if(q.matching&&item.outcome!==null) review.append(el('h3','解説'));else if(!q.matching&&typeof reason==='string') review.append(el('h3','解説'),el('p',withSeikeiYear(reason,q)));if(q.choicePractice&&item.outcome!==null){review.append(seikeiFeedback(q,item.response,item.outcome,el));const textbook=seikeiTextbookReview(q,el);if(textbook)review.append(textbook);const refs=importanceSources(q,el);if(refs)review.append(refs)}
      if(!q.choicePractice&&item.outcome!==null){const textbook=seikeiTextbookReview(q,el);if(textbook)review.append(textbook);}
      if(item.outcome!==null){const reference=publicWorkbookReview(q,publicWorkbookRefIds,el);if(reference)review.append(reference);}
      if(item.outcome!==null)appendPrinciple(review,q.seikeiPrinciple,el); // Read only the frozen snapshot, never the current bank.
      const next=wrong.find(n=>n>i);
      body.append(review,button('結果一覧に戻る',()=>roundLocation(id),'secondary'));
      if(next!==undefined) body.append(button('次の誤答へ',()=>roundLocation(id,next)));
      body.append(toStats);
    }
  } catch {
    if (location.hash !== '#'+path) return;
    body.replaceChildren(heading('演習結果を開けませんでした'),el('p','成績の「過去の演習結果」にある結果か、別端末の結果なら同期が済んでいるか確認してください。'),toStats);
  }
  render(body,moveFocus);
}

function showSummary(moveFocus) {
  updateQuizTimer();
  const body = el('div', null, 'roomy');
  const { correct, missed, questions, title, outcomes } = session;
  const stats = { correct, attempts: outcomes.size };
  const pending = questions.filter((_, index) => !outcomes.has(index));
  const saved = el('small', '', 'muted');
  saved.setAttribute('role', 'status');
  archiveCompletedRound(saved);
  const summary = panel(el('h2', rate(stats)), el('p', correct + ' / ' + stats.attempts + '問正解' + (pending.length ? ' · 未回答 ' + pending.length + '問' : '')),
    el('p', '所要時間 ' + formatQuizDuration(elapsedQuizSeconds())));
  summary.append(saved);
  const pendingPractice = pending.filter(q => !archivedQuestionIds.has(q.id));
  if (pendingPractice.length) summary.append(button('未回答の' + pendingPractice.length + '問を練習', () => openQuiz(pendingPractice, '今回の未回答')));
  if (syncSettings()) summary.append(syncStatus());
  if (missed.length) {
    summary.append(button('誤答を順に見る（' + missed.length + '問）', () => openResultQuestion(nextWrongIndex(-1)), 'secondary'));
    const missedPractice = missed.filter(q => !archivedQuestionIds.has(q.id));
    if (missedPractice.length) summary.append(button('間違えた' + missedPractice.length + '問を練習', () => openQuiz(missedPractice, '今回の間違い')));
  }
  summary.append(button(session.structure ? '構造決定に戻る' : '問題一覧に戻る',
    () => { location.hash = session.structure ? 'structure' : 'home'; }, 'secondary'));
  const list = el('ol', null, 'results quiz-result-list');
  for (const [index, question] of questions.entries()) {
    const row = el('li', null, 'quiz-result-row');
    const outcome = outcomes.get(index);
    const state = outcome === true ? 'correct' : outcome === false ? 'wrong' : 'unanswered';
    const label = el('span', outcome === true ? '○ 正解' : outcome === false ? '× 不正解' : '未回答', 'quiz-result-mark');
    label.dataset.result = state;
    const caption = el('div', null, 'quiz-result-caption');
    const prompt = question.choicePractice?seikeiDisplayedQuestion(question).statement:(question.label || question.prompt || titlesByQuestion.get(question.id) || '');
    const number = String(index + 1);
    if(question.importance)caption.append(el('span','重要度 '+question.importance,'difficulty'));
    if (question.difficulty) caption.append(chemistryBadge(question));
    caption.append(el('strong', number + '問目'), label, el('span', prompt, 'quiz-result-prompt'));
    const view = button('問題を見る', () => openResultQuestion(index), 'secondary quiz-result-review');
    view.id = 'result-review-' + index;
    view.setAttribute('aria-label', number + '問目の問題を見る');
    // Unanswered questions are also available for review and answering.
    row.append(caption, view);
    list.append(row);
  }
  body.append(heading('練習結果', title), summary, panel(el('h2', '問題ごとの結果'), list));
  render(body, moveFocus);
}

function showPaperImport(payload, moveFocus) {
  const title = '紙の成績を取り込む';
  const match = /^([\w-]{1,48})\.(\d{1,2})\.([\d.,]*)$/.exec(payload);
  const limit = Number(match?.[2]);
  const workbook = sectionsBySubject.get('english').filter(section => /^s\d+$/.test(section.id));
  const selected = match && limit >= 1 && limit <= workbook.length ? workbook.slice(0, limit) : [];
  const questions = selected.flatMap(section => section.questions);
  const byNumber = new Map(selected.flatMap((section, index) => section.questions.map(question => [
    (index + 1) + '.' + question.number, question.id,
  ])));
  const misses = match?.[3] ? match[3].split(',') : [];
  if (!questions.length || misses.some(number => !byNumber.has(number)) || new Set(misses).size !== misses.length) {
    render(panel(heading(title), el('p', '取り込みリンクを確認してください。')), moveFocus);
    return;
  }
  const wrong = new Set(misses.map(number => byNumber.get(number)));
  const summary = 'Section 1〜' + limit + ' · ' + questions.length + '問中 ' + wrong.size + '問不正解';
  const status = el('p', '', 'muted');
  status.setAttribute('role', 'status');
  const key = match[1];
  const start = button('このブラウザに各問1回分を保存', () => {
    try {
      const saved = readHistory();
      const imported = Array.isArray(saved.__paperImports) ? saved.__paperImports : [];
      if (!imported.includes(key)) {
        for (const question of questions) {
          const previous = saved[question.id];
          const correct = !wrong.has(question.id);
          saved[question.id] = {
            ...previous,
            attempts: (previous?.attempts ?? 0) + 1,
            correct: (previous?.correct ?? 0) + Number(correct),
            lastCorrect: previous?.attempts ? previous.lastCorrect : correct,
            lastAt: previous?.lastAt,
          };
        }
        saved.__paperImports = [...imported, key];
        localStorage.setItem(storageKey, JSON.stringify(saved));
      }
      updateHistory(saved);
      storageFailed = false;
      document.querySelector('#storage-warning').hidden = true;
      start.disabled = true;
      status.textContent = '保存しました。';
    } catch {
      status.textContent = '保存できませんでした。このブラウザの保存設定を確認してください。';
    }
  });
  if (remoteHistory?.paper.id === key || localHistory.__paperImports?.includes(key)) {
    start.disabled = true;
    status.textContent = 'このブラウザに取り込み済みです。';
  }
  render(panel(heading(title, summary), start, status,
    button('成績を見る', () => { location.hash = 'stats'; }, 'secondary')), moveFocus);
}

function showStructures(moveFocus) {
  const body = el('div', null, 'roomy');
  const all = structureSets.flatMap(s => s.questions);
  body.append(heading('構造決定', '大学入試の解説を参考にした自作問題。原子のつながりと結合の種類を採点します。'));
  const list = el('div', null, 'stack');
  const [label, level] = select('難易度', [['all', 'すべて'], ['中', '中難度'], ['高', '高難度']], 'all');
  const [filterLabel, field] = select('出題条件', [['all','すべて'], ['missed','前回不正解'], ['ever','一度でも不正解'], ['new','未回答']], 'all');
  const controls = el('div', null, 'controls');
  controls.append(label, filterLabel);
  const status = el('div', null, 'row');
  status.setAttribute('role','status');
  function update() {
    const picks = all.filter(q => {
      if (level.value !== 'all' && q.level !== level.value) return false;
      const stats = count(q);
      return field.value === 'all' || (field.value === 'new' && !stats.attempts)
        || (field.value === 'missed' && stats.lastCorrect === false)
        || (field.value === 'ever' && stats.attempts > stats.correct);
    });
    const start = button('まとめて練習', () => openQuiz(picks,'構造決定'));
    start.disabled = !picks.length;
    status.replaceChildren(el('strong', picks.length+'問'), start);
    list.replaceChildren();
    for (const section of structureSets) {
      const questions = section.questions.filter(q => picks.includes(q));
      if (!questions.length) continue;
      const group = el('details',null,'section-group catalog-group');
      const head = el('summary');
      head.append(el('strong',section.title),catalogProgress(questions,section.title));
      group.append(head);
      for (const q of questions) {
        const stats = count(q);
        const mark = stats.attempts ? (stats.lastCorrect ? '前回正解' : '前回不正解') : '未回答';
        group.append(button('問'+q.number+'　'+q.prompt.split('　')[0]+' ・ '+levelText(q)+mark,
          () => openQuiz([q],section.title),'section-link'));
      }
      group.append(button('この大学の'+questions.length+'問を練習', () => openQuiz(questions,section.title),'secondary'));
      list.append(group);
    }
  }
  level.onchange = field.onchange = update;
  update();
  body.append(panel(catalogProgress(all,'構造決定'),controls,status),list);
  render(body,moveFocus);
}

let ankiView;
const loadAnki = () => import('../anki-synchronizer/quiz-integration.mjs?v=4');
const isAnkiPage = (hash) => ['#anki', '#home-anki', '#stats-anki'].includes(hash);
function ankiSourceLink(stats) {
  const link = el('a', stats ? 'Ankiの成績' : 'Ankiのデッキ');
  link.href = stats ? '#stats-anki' : '#home-anki';
  return link;
}

function showAnki(moveFocus, stats) {
  const controller = new AbortController();
  ankiView = controller;
  const body = el('div', null, 'roomy integrated-anki');
  const links = el('div', null, 'integrated-anki-controls');
  const back = el('a', stats ? '通常クイズの成績' : '通常の問題集');
  back.href = stats ? '#stats' : '#home';
  links.append(back, ankiSourceLink(!stats));
  const region = el('div', 'Ankiを読み込み中…', 'stack');
  body.append(heading(stats ? '成績 · Anki' : '問題 · Anki'), links, region);
  render(body, moveFocus);
  void loadAnki().then(({ mountIntegratedAnki }) => {
    if (!controller.signal.aborted) mountIntegratedAnki(region, stats ? 'stats' : 'practice', controller.signal);
  }).catch(() => {
    if (!controller.signal.aborted) region.textContent = 'Ankiを読み込めませんでした。再読み込みしてください。';
  });
}

function route(moveFocus) {
  ankiView?.abort();
  const page = location.hash.slice(1);
  const isStructure = page === 'structure' || (page === 'quiz' && session?.structure);
  const navPage = isStructure ? 'structure' : (['stats', 'stats-rounds', 'stats-anki'].includes(page) || page.startsWith('round/')) ? 'stats' : 'home';
  for (const name of ['home', 'structure', 'stats']) {
    const nav = document.querySelector('#nav-' + name);
    if (name === navPage) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
  if (isAnkiPage(location.hash)) showAnki(moveFocus, page === 'stats-anki');
  else if (banksStatus === 'loading') render(el('p', '問題を読み込み中…'), moveFocus);
  else if (banksStatus === 'failed') render(panel(heading('問題を読み込めませんでした'), button('再読み込み', () => location.reload())), moveFocus);
  else if (page.startsWith('import=')) showPaperImport(page.slice(7), moveFocus);
  else if (page === 'structure') showStructures(moveFocus);
  else if (page === 'stats' || page === 'stats-rounds') showStats(moveFocus);
  else if (page.startsWith('round/')) void showArchivedRound(page, moveFocus);
  else if (page === 'english-review-todai-december') {
    activeSubject = 'english';
    sections = sectionsBySubject.get(activeSubject);
    const section = sections?.find(entry => entry.id === 's-english-todai-december-review');
    window.history.replaceState(window.history.state, '', '#home');
    showHome(moveFocus);
    if (section) openSection(section);
  }
  else if (page === 'quiz' && session) showQuiz(moveFocus);
  else showHome(moveFocus);
}

// Match the chapter numbers in the 教育図書 textbook outlines, not the item prefixes (which restart).
const textbookChapters = {
  'politics-economics': [
    ["地方自治と国政","選挙と政治参加","日本国憲法と人権","民主政治とはなにか？"],
    ["経済とはなにか？","金融のしくみと企業","労働市場","国民経済と経済成長","財政金融政策","社会保障と福祉","日本経済の今と、これから"],
    ["国際政治と国際社会","国際情勢と日本の安全保障","国際経済"],
  ],
  'public-studies': [
    ["公共と人","Seminar","公共と倫理","公共の基本原理"],
    ["法と社会","契約と消費","司法と裁判","政治参加","国政と地方自治","国家主権と領土問題","安全保障","国際社会と日本","職業選択","労働問題","市場経済","金融","社会保障","財政と税","国際経済"],
    ["持続可能な社会へ"],
  ],
};

function withTextbookDisplayTitle(section, subjectId) {
  if (section.collection !== '教科書' || !['politics-economics', 'public-studies'].includes(subjectId)) return section;
  const separator = section.title.search(/[|｜]/);
  if (separator === -1) return section;
  const title = section.title.slice(separator + 1).trim();
  if (!title) return section;
  const topic = section.title.slice(0, separator).trim();
  const chapter = textbookChapters[subjectId]?.findIndex(topics => topics.includes(topic)) ?? -1;
  const scopeChapter = chapter < 0 ? topic : `第${chapter + 1}章　${topic}`;
  const printedSectionNumber = title.match(/^(\d+(?:-\d+)*)\s/u)?.[1];
  return { ...section, title, scopeChapter, printedSectionNumber };
}

async function initialize() {
  const restoreConnection = syncSettings() ? Promise.resolve() : restoreSyncConnection()
    .then(saved => { if (saved && !syncSettings()) saveSyncSettings(saved.settings, { epoch: saved.epoch, memoryOnly: true }); })
    .catch(() => {});
  try {
    device = currentDevice();
    remoteHistory = cachedHistory();
    updateHistory(readHistory());
  } catch {
    storageFailed = true;
  }
  try {
    await Promise.all(subjectBanks.map(async bank => {
      const response = await fetch(bank.url).catch(error => {
        if (bank.optional) return null;
        throw error;
      });
      if (bank.optional && !response?.ok) return;
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const { sections: bankSections, booklets: documents, themeSections, practiceVariants } = await response.json().catch(error => {
        if (bank.optional) return {};
        throw error;
      });
      if (!bankSections?.length) {
        if (bank.optional) return;
        throw new Error('No questions');
      }
      // Keep the bank and saved history intact, but retire this duplicate collection from practice.
      const sourceSections=bank.id==='politics-economics'?applyVerifiedBookletExplanations(applyVerifiedWorkbookTranscription(bankSections)):bankSections;
      const loaded = sourceSections.filter(section => section.collection !== '12月4日 写真教材')
        .map(section => withTextbookDisplayTitle(section, bank.id));
      if (bank.id === 'mathematics') {
        try {
          const pages = await fetch('./integral-pages.json?v=1');
          if (pages.ok) {
            integrals = integralSection(await pages.json());
            loaded.unshift(integrals);
          }
        } catch { /* Keep other mathematics exercises available. */ }
      }
      if (bank.id === 'english') {
        loaded.push(...vocabularyTests, ...affixSets);
        const additions = await Promise.all(['english-tw26-exercises.json', 'english-tw26-reading-vocab.json', 'english-context-idioms.json', 'english-target-context.json', 'english-todai-december-review.json'].map(async file => {
          try {
            const response = await fetch('./' + file + '?v=2');
            if (!response.ok) return [];
            const { sections } = await response.json();
            return Array.isArray(sections) && sections.every(s => s.id && Array.isArray(s.questions)) ? sections : [];
          } catch { return []; }
        }));
        additions.forEach(group => loaded.push(...group));
      }
      if (bank.id === 'chemistry') {
        try {
          const response = await fetch('./chem-tw26-review.json?v=1');
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data.sections) && data.sections.every(s => s.id && Array.isArray(s.questions))) loaded.push(...data.sections);
          }
        } catch { /* Keep the existing chemistry exercises available. */ }
      }
      if (bank.supplementaryUrl) {
        try {
          const extra = await fetch(bank.supplementaryUrl);
          if (extra.ok) {
            const { sections: additional } = await extra.json();
            if (Array.isArray(additional) && additional.every(section => section.id && Array.isArray(section.questions))) {
              const afterTextbook = loaded.findLastIndex(section => section.collection === '教科書');
              loaded.splice(afterTextbook < 0 ? loaded.length : afterTextbook + 1, 0, ...additional);
            }
          }
        } catch {
          // The original bank is usable even if the supplementary file is unavailable.
        }
      }
      if (bank.choicePracticeUrl) {
        try { const r=await fetch('./seikei-principles.json?v=4');if(r.ok)seikeiPrinciples=await r.json(); } catch { /* Offline or old deploy: keep the original explanations. */ }
        try {
          const result = await fetch('./politics-economics-dec18-check.json?v=1');
          if (result.ok) {
            const { sections: additional } = await result.json();
            if (Array.isArray(additional) && additional.every(section => section.id && Array.isArray(section.questions))) loaded.push(...additional);
          }
        } catch { /* The core bank is available without this supplemental set. */ }
        try {
          const response = await fetch(bank.choicePracticeUrl);
          if (response.ok) {
            const { sections: practice } = await response.json();
            if (Array.isArray(practice)){
              const optional=async path=>{try{const r=await fetch(path);return r.ok?await r.json():{};}catch{return {};}};
              const [pack,refs]=await Promise.all([optional('./politics-economics-choice-variants.json?v=4'),optional('./politics-economics-review-refs.json?v=1')]);const original=prepareChoiceSections(practice,pack,refs);for(const section of [...original,...splitIndependentStatements(original)])for(const q of section.questions)originalSeikeiChoiceById.set(q.id,q);const sorted=refineSeikeiTopics(splitIndependentStatements(applyVerifiedEditorialAlternates(applyLawReview(original))));for(const s of sorted)for(const q of s.questions)unmergedSeikeiChoiceById.set(q.id,q); loaded.push(...mergePractice(sorted));}
          }
        } catch {
          // A missing optional practice pack cannot disable the original bank.
        }
      }
      if (bank.id === 'chemistry') {
        loaded.push(...structureSets);
        for (const section of loaded) {
          for (const q of section.questions) q.difficulty = chemistryLevels[q.id];
        }
        loaded.push(...schoolChemistry);
        try {
          const response = await fetch('./chemistry-toshin-qa.json?v=19');
          if (!response.ok) throw new Error('HTTP ' + response.status);
          const supplemental = await response.json();
          loaded.push(...supplemental.sections);
        } catch {
          toshinUnavailable = true;
        }
      }
      for (const [id, booklet] of Object.entries(documents ?? {})) booklets.set(id, booklet);
      const isArchived = section => archivedCollections[bank.id]?.has(section.collection);
      const isObsolete = bank.id==='politics-economics' ? isVerifiedObsoleteBooklet : () => false;
      const practiceSections = loaded.filter(section => !isArchived(section)).map(section=>{
        if(!section.questions.some(isObsolete))return section;
        return {...section,questions:section.questions.filter(q=>!isObsolete(q))};
      }).filter(section=>section.questions.length);
      const archivedSections = loaded.flatMap(section=>{
        if(isArchived(section))return [section];
        const questions=section.questions.filter(isObsolete);
        return questions.length?[{...section,id:section.id+'-old-rules',collection:'出題休止（制度変更）',questions}]:[];
      });
      sectionsBySubject.set(bank.id, practiceSections);
      if (archivedSections.length) {
        archivedSectionsBySubject.set(bank.id, archivedSections);
        for (const section of archivedSections) for (const q of section.questions) archivedQuestionIds.add(q.id);
      }
      if (themeSections?.length) {
        const questions = new Map(practiceSections.flatMap(section => section.questions.map(question => [question.id, question])));
        themeSectionsBySubject.set(bank.id, themeSections.map(({ questionIds, ...section }) => ({
          ...section, questions: questionIds.map(id => questions.get(id)).filter(Boolean),
        })).filter(section => section.questions.length));
      }
      for (const section of loaded) {
        for (const question of section.questions) {
          if (practiceVariants?.[question.id]) question.practiceVariant = practiceVariants[question.id];
          if (bank.id === 'chemistry') prepareInorganic(question);
          titlesByQuestion.set(question.id, section.title);
        }
      }
    }));
    const civics=rehomePublicPrinciples(sectionsBySubject.get('politics-economics')??[],sectionsBySubject.get('public-studies')??[]);
    sectionsBySubject.set('politics-economics',civics.politics);
    const reference=publicReferenceNavigation(civics.publicStudies);
    sectionsBySubject.set('public-studies',reference.originals);
    themeSectionsBySubject.set('public-studies',[...(themeSectionsBySubject.get('public-studies')??[]),...reference.themes]);
    publicWorkbookRefIds=reference.referenceById;
    sections = sectionsBySubject.get(activeSubject);
    try {
      const response = await fetch('./explanations.json?v=6');
      if (response.ok) explanations = await response.json();
    } catch {}
    banksStatus = 'ready';restoreSeikei();window.addEventListener('pagehide',saveSeikei);
    if (!isAnkiPage(location.hash)) route(false);
    void restoreConnection.then(async () => {
      if (syncSettings()) {
        if (location.hash === '#stats') showStats(false);
        if (await requestSync()) refreshSyncedView();
      }
    });
    window.addEventListener('online', () => { void requestSync().then(success => { if (success) refreshSyncedView(); }); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') pullVisibleHistory();
      else if (syncTimer) { clearTimeout(syncTimer); void requestSync(); }
    });
    window.addEventListener('focus', pullVisibleHistory);
    setInterval(pullVisibleHistory, 90000);
    document.addEventListener('visibilitychange', updateQuizTimer);
    window.addEventListener('blur', updateQuizTimer);
    window.addEventListener('focus', updateQuizTimer);
    window.addEventListener('storage', event => {
      if (event.key === syncEpochKey) {
        if (!syncSettings() && location.hash === '#stats') {
          showSyncStatus('このブラウザーのGitHub接続を解除しました。');
          showStats(false);
        }
        return;
      }
      if (event.key !== storageKey || storageFailed) return;
      try {
        updateHistory(readHistory());
        if (location.hash !== '#quiz' && !isAnkiPage(location.hash)) route(false);
      } catch {
        storageFailed = true;
        document.querySelector('#storage-warning').hidden = false;
      }
    });
  } catch {
    banksStatus = 'failed';
    if (!isAnkiPage(location.hash)) route(false);
  }
}

window.addEventListener('hashchange', () => {
  route(true);
  if (banksStatus === 'ready' && location.hash.startsWith('#stats')) pullVisibleHistory();
  window.scrollTo(0, 0);
});
if (isAnkiPage(location.hash)) route(false);
initialize();
if (!isAnkiPage(location.hash)) {
  void loadAnki().then(module => module.preloadIntegratedAnki?.()).catch(() => {
    // Anki is optional. Report connection errors only when the view is opened.
  });
}
