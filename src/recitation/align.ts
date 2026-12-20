import type { Word } from './speech';

export type Kind = 'match' | 'missing' | 'extra' | 'changed' | 'repeat' | 'corrected' | 'uncertain';
export interface Finding {
  expected?: string;
  heard?: Word;
  kind: Kind;
  index: number;
}
export function key(s: string) {
  return s
    .normalize('NFC')
    .replace(/ٱ/g, 'ا')
    .replace(/[^ء-غف-ي]/g, '');
}
export const tokens = (text: string) => text.split(/\s+/).filter((x) => key(x));

// Prefer an exact neighbour over a near spelling, then unrelated words.
// Penalize insertion/deletion by 10 and use integer costs to keep ties stable.
function substitution(a: string, b: string) {
  if (a === b) return 0;
  if (a.length >= 3 && a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1)
    return 8;
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  if (short.length >= 2 && long.length === short.length + 1) {
    for (let i = 0; i < long.length; i++) if (long.slice(0, i) + long.slice(i + 1) === short) return 6;
  }
  return 10;
}

// A skipped space in a CTC path can hide a full insertion. Split only at
// a measured character anchor, leaving at least three unexpected letters.
function splitJoined(row: Finding): Finding[] {
  if (row.kind !== 'changed' || !row.expected || !row.heard?.anchors) return [row];
  const w = row.heard,
    ref = key(row.expected),
    heard = key(w.text);
  if (ref.length < 2 || heard.length - ref.length < 3 || w.anchors?.length !== heard.length)
    return [row];
  const prefix = heard.startsWith(ref),
    suffix = heard.endsWith(ref);
  if (prefix === suffix) return [row];
  const n = prefix ? ref.length : heard.length - ref.length;
  const gap = w.anchors[n];
  const first = { ...w, text: heard.slice(0, n), end: w.start + gap, anchors: w.anchors.slice(0, n) };
  const last = {
    ...w,
    text: heard.slice(n),
    start: w.start + gap,
    anchors: w.anchors.slice(n).map((t) => t - gap),
  };
  return prefix
    ? [
        { ...row, kind: 'match', heard: first },
        { index: row.index + 1, kind: 'extra', heard: last },
      ]
    : [
        { index: row.index, kind: 'extra', heard: first },
        { ...row, kind: 'match', heard: last },
      ];
}

// A restart can repair one internal edit. Require a reliable repeated
// opening and ending, and a complete second take through the edit.
function repairedPhrase(attempt: Finding[], rows: Finding[], end: number) {
  const n = attempt.length;
  if (n < 2 || n > 12) return false;
  const weak = attempt.some((r) => r.heard!.confidence < 0.8);
  const first = attempt.map((r) => key(r.heard!.text));
  for (const size of [n, n + 1, n - 1]) {
    if (size < 2 || end + size > rows.length) continue;
    const again = rows.slice(end, end + size);
    if (again.some((r) => r.kind !== 'match' || r.heard!.confidence < 0.8)) continue;
    // Silence can degrade the discarded take. Only relax its confidence
    // threshold for a complete, high-confidence restart of the passage.
    if (
      weak &&
      !(
        end === n &&
        size >= 3 &&
        end + size === rows.length &&
        again[0].heard!.start - attempt[n - 1].heard!.end >= 1.2 &&
        again.every((r) => r.heard!.confidence >= 0.9)
      )
    )
      continue;
    const next = again.map((r) => key(r.expected!));
    if (first[0] !== next[0] || first[n - 1] !== next[size - 1]) continue;
    let k = 1;
    while (k < Math.min(size, n) && first[k] === next[k]) k++;
    if (k === Math.min(size, n)) continue;
    const a = k + Number(n >= size),
      b = k + Number(size >= n);
    if (!first.slice(a).every((w, j) => w === next[b + j])) continue;
    attempt.forEach((r, j) => (r.kind = j === k ? 'corrected' : 'repeat'));
    return true;
  }
  return false;
}

// Align the independent transcript, never prompt the recognizer with the target.
// A match at the end of a restart supersedes the abandoned attempt.
export function align(text: string, words: Word[], partial = false) {
  const ref = tokens(text),
    a = ref.map(key),
    b = words.map((w) => key(w.text));
  const cost = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => 10 * (i + j)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      cost[i][j] = Math.min(
        cost[i - 1][j] + 10,
        cost[i][j - 1] + 10,
        cost[i - 1][j - 1] + substitution(a[i - 1], b[j - 1]),
      );
  let i = a.length,
    j = b.length;
  if (partial) for (let k = i - 1; k >= 0; k--) if (cost[k][j] < cost[i][j]) i = k;
  const path: Finding[] = [];
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1]) {
      path.push({ index: --i, expected: ref[i], heard: words[--j], kind: 'match' });
    } else if (j && cost[i][j] === cost[i][j - 1] + 10) {
      path.push({ index: i, heard: words[--j], kind: 'extra' });
    } else if (i && cost[i][j] === cost[i - 1][j] + 10) {
      path.push({ index: --i, expected: ref[i], kind: 'missing' });
    } else {
      path.push({ index: --i, expected: ref[i], heard: words[--j], kind: 'changed' });
    }
  }
  const ordered = path.reverse();
  const joined = partial ? new Set<Finding>() : recoverJoinedGap(ordered);
  const rows = ordered.flatMap(splitJoined);
  // Backtracking favors the final correct take. Recognize a whole repeated
  // phrase, even when it spans more than a single token.
  for (let first = 0; first < rows.length;) {
    if (rows[first].kind !== 'extra') {
      first++;
      continue;
    }
    let end = first;
    while (rows[end]?.kind === 'extra') end++;
    const phrase = rows.slice(first, end);
    if (
      phrase.every(
        (r, n) => rows[end + n]?.kind === 'match' && key(r.heard!.text) === key(rows[end + n].expected!),
      )
    ) {
      phrase.forEach((r) => (r.kind = 'repeat'));
    } else if (repairedPhrase(phrase, rows, end)) {
      first = end;
      continue;
    }
    // The speaker restarts from a shared phrase and replaces its last word.
    if (
      phrase.length >= 2 &&
      phrase.length <= 8 &&
      phrase.every((r) => r.heard!.confidence >= 0.8) &&
      phrase.every((r, n) => {
        const next = rows[end + n];
        return (
          next?.kind === 'match' &&
          next.heard!.confidence >= 0.8 &&
          (n === phrase.length - 1 || key(r.heard!.text) === key(next.expected!))
        );
      }) &&
      key(phrase[phrase.length - 1].heard!.text) !== key(rows[end + phrase.length - 1].expected!)
    ) {
      phrase.forEach((r, n) => (r.kind = n === phrase.length - 1 ? 'corrected' : 'repeat'));
    }
    first = end;
  }
  // Only flag short internal gaps. A near spelling requires an extra exact anchor.
  const strong = (i: number) => rows[i]?.kind === 'match' && rows[i].heard!.confidence >= 0.8;
  function supported(i: number, step: number) {
    const row = rows[i];
    if (strong(i)) return true;
    if (!row?.heard || row.heard.confidence < 0.7 || !strong(i + step)) return false;
    const x = key(row.expected || ''),
      y = key(row.heard.text);
    return (
      x === y ||
      (row.kind === 'changed' &&
        x.length >= 3 &&
        x.length === y.length &&
        [...x].filter((c, j) => c !== y[j]).length === 1)
    );
  }
  for (let i = 0; i < rows.length;) {
    if (rows[i].kind !== 'missing') {
      i++;
      continue;
    }
    let end = i + 1;
    while (rows[end]?.kind === 'missing') end++;
    const certain = end - i <= 3 && strong(i - 1) && strong(end);
    const probable =
      end === i + 1 && ((strong(i - 1) && supported(end, 1)) || (strong(end) && supported(i - 1, -1)));
    if (!certain && !probable && !joined.has(rows[i]))
      for (let j = i; j < end; j++) rows[j].kind = 'uncertain';
    if (!certain && probable) {
      const weak = strong(i - 1) ? rows[end] : rows[i - 1];
      weak.kind = 'uncertain';
    }
    i = end;
  }
  for (let k = 0; k < rows.length; k++) {
    const row = rows[k];
    if (row.kind === 'extra') {
      const next = rows[k + 1];
      if (a.slice(Math.max(0, row.index - 4), row.index + 1).includes(key(row.heard!.text)))
        row.kind = 'repeat';
      else if (next?.kind === 'match' && next.heard!.start - row.heard!.end > 0.45)
        row.kind = 'corrected';
    }
    if (row.heard && row.heard.confidence < 0.8) row.kind = 'uncertain';
    // A single duplicated grapheme or spelling difference may come from
    // recognition. Keep it visible without calling it a memorization error.
    if (row.kind === 'changed' && substitution(key(row.expected!), key(row.heard!.text)) === 6)
      row.kind = 'uncertain';
  }
  return rows;
}

export function report(text: string, words: Word[]) {
  if (!words.length || words.filter((w) => w.confidence >= 0.8).length < words.length * 0.5)
    throw Error('الصوت غير واضح. قرّب الميكروفون وأعد التسميع.');
  const rows = align(text, words);
  if (rows.filter((r) => r.kind === 'match').length < Math.min(2, tokens(text).length))
    throw Error('تعذّر تحديد موضع التلاوة. راجع الآية المختارة وأعد التسجيل.');
  return rows;
}

// Sometimes CTC emits a single token for both sides of a skipped word.
// Preserve the two acoustic fragments as uncertain; never promote them to matches.
function recoverJoinedGap(rows: Finding[]) {
  const recovered = new Set<Finding>();
  const clear = (r: Finding) => r.kind === 'match' && r.heard!.confidence >= 0.9;
  for (let i = 1; i + 3 < rows.length; i++) {
    if (!clear(rows[i - 1]) || !clear(rows[i + 3])) continue;
    const window = rows.slice(i, i + 3);
    if (window.filter((r) => r.kind === 'missing').length !== 2) continue;
    const w = window.find((r) => r.kind === 'changed')?.heard;
    if (!w?.anchors || w.confidence < 0.6) continue;
    const [left, middle, right] = window.map((r) => key(r.expected!));
    const text = key(w.text);
    if (
      left.length < 2 ||
      right.length < 2 ||
      left.length + right.length < 5 ||
      middle.length < 2 ||
      middle === left ||
      middle === right ||
      text.length !== w.anchors.length
    )
      continue;
    const restarted = text === left[0] + left + right && w.anchors[1] - w.anchors[0] >= 0.5;
    if (text !== left + right && !restarted) continue;
    const cut = text.length - right.length;
    const gap = w.anchors[cut];
    if (!(gap > 0 && gap < w.end - w.start)) continue;
    const before = {
      ...w,
      text: text.slice(0, cut),
      end: w.start + gap,
      anchors: w.anchors.slice(0, cut),
    };
    const after = {
      ...w,
      text: right,
      start: w.start + gap,
      anchors: w.anchors.slice(cut).map((t) => t - gap),
    };
    rows[i] = { ...window[0], kind: 'uncertain', heard: before };
    rows[i + 1] = { index: window[1].index, expected: window[1].expected, kind: 'missing' };
    rows[i + 2] = { ...window[2], kind: 'uncertain', heard: after };
    recovered.add(rows[i + 1]);
    i += 2;
  }
  return recovered;
}
