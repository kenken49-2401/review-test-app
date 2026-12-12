// Local calendar dates follow the device on which the answer was graded.
export function dayKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

// Compact per-question buckets: attempts, correct answers, active milliseconds.
export function addDay(days, key, [tries, right, ms]) {
  const [a, b, c] = days[key] ?? [0, 0, 0];
  days[key] = [a + tries, b + right, c + ms];
}

export function mergeDays(first, second) {
  if (!first) return second;
  if (!second) return first;
  const days = { ...first };
  for (const [key, totals] of Object.entries(second)) addDay(days, key, totals);
  return days;
}

export function summarizeDays(entries) {
  const result = {};
  for (const entry of entries) {
    if (!entry?.days) continue;
    for (const [key, [tries, right, ms]] of Object.entries(entry.days)) {
      const day = result[key] ??= { attempts: 0, correct: 0, ms: 0, unique: 0 };
      day.attempts += tries;
      day.correct += right;
      day.ms += ms;
      day.unique++;
    }
  }
  return result;
}
