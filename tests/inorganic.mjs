import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareInorganic, drawInorganic } from '../inorganic.mjs';
const counts = { binary: 0, choice: 0, recall: 0 };
for (const file of ['chemistry.json', 'chemistry-toshin.json', 'chemistry-toshin-qa.json']) {
  const { sections } = JSON.parse(readFileSync(new URL('../' + file, import.meta.url)));
  for (const section of sections) {
    for (const q of section.questions) {
      const old = structuredClone(q);
      prepareInorganic(q);
      if ((old.topic ?? section.topic) !== 'inorganic' || old.kind !== 'true-false') {
        assert.deepEqual(q, old);
        continue;
      }
      assert.equal(q.id, old.id);
      if (q.shuffleChoices) {
        counts.choice++;
        assert.equal(section.collection, '暗記・想起マスターリスト');
        assert.equal(new Set(q.choices).size, 4);
        assert.ok(q.explanation && !q.practiceVariant);
        const positions = new Set();
        for (let i = 0; i < 100; i++) {
          const x = drawInorganic(q, () => i / 100);
          positions.add(x.answer);
          assert.equal(x.choices[x.answer], q.choices[0]);
        }
        assert.equal(positions.size, 4);
      } else {
        counts.binary++;
        if (section.collection === '暗記・想起マスターリスト') counts.recall++;
        assert.ok(q.practiceVariant.inorganic);
        assert.notEqual(q.prompt, q.practiceVariant.prompt);
        assert.ok(!q.practiceVariant.prompt.includes('という記述には誤りがある'));
        for (const r of [0, 0.549, 0.55, 0.999]) {
          const x = drawInorganic(q, () => r);
          assert.equal(['誤り','誤','×'].includes(x.choices[x.answer]), r < 0.55);
          assert.ok(x.explanation && x.id === old.id);
          if (x !== q) assert.equal(x.label, x.prompt);
        }
      }
    }
  }
}
assert.deepEqual(counts, { binary: 297, choice: 44, recall: 28 });
console.log('PASS', counts);
