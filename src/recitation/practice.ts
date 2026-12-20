import hafs from './hafs.json';
import starts from './pageStarts.json';
import { tokens, key, type Finding } from './align';

export const verses = hafs.flatMap((chapter, s) =>
  chapter.map((text, v) => ({ s: s + 1, v: v + 1, text })),
);
export type Verse = (typeof verses)[number];
export const idOf = (a: Verse) => a.s + ':' + a.v;
export const byId = new Map(verses.map((v, i) => [idOf(v), i]));
export const pageOf = (index: number) => {
  const i = starts.findIndex((n) => n > index);
  return i === -1 ? 604 : i;
};
export function pageVerses(page: number) {
  if (!Number.isInteger(page) || page < 1 || page > 604) throw Error('رقم الصفحة غير صحيح');
  return verses.slice(starts[page - 1], starts[page]);
}
export function passage(items: Verse[]) {
  const positions = items.flatMap((verse) =>
    tokens(verse.text).map((word, index) => ({ verse, index, word })),
  );
  return { items, positions, text: items.map((v) => v.text).join(' ') };
}
export type Passage = ReturnType<typeof passage>;
export function locate(p: Passage, r: Finding) {
  const pos = p.positions[Math.min(r.index, p.positions.length - 1)];
  return { ...pos, index: r.index === p.positions.length ? pos.index + 1 : pos.index };
}

export interface Card {
  id: string;
  verse: string;
  index: number;
  kind: 'missing' | 'extra' | 'changed';
  count: number;
  stage: number;
  due: string;
  last: string;
}
export function day(date = new Date(), offset = 0) {
  const d = new Date(date);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export const intervals = [1, 3, 7, 14];
export function updateCards(
  existing: Card[],
  p: Passage,
  rows: Finding[],
  blind: boolean,
  now = new Date(),
) {
  const today = day(now);
  const cards = new Map(existing.map((c) => [c.id, c]));
  const touched = new Set<string>();
  const clean = new Map(p.items.map((v) => [idOf(v), 0]));
  const blocked = new Set<string>();
  for (const row of rows) {
    const pos = locate(p, row),
      verse = idOf(pos.verse);
    if (row.kind === 'match') clean.set(verse, clean.get(verse)! + 1);
    if (row.kind !== 'match' && row.kind !== 'repeat') blocked.add(verse);
    if (row.kind !== 'extra' && row.kind !== 'changed' && row.kind !== 'missing') continue;
    const id = verse + ':' + pos.index + ':' + row.kind;
    if (touched.has(id)) continue;
    touched.add(id);
    cards.set(id, {
      id,
      verse,
      index: pos.index,
      kind: row.kind,
      count: (cards.get(id)?.count || 0) + 1,
      stage: 0,
      due: today,
      last: today,
    });
  }
  for (const c of existing) {
    if (!blind || blocked.has(c.verse) || !clean.has(c.verse) || c.due > today) continue;
    const verse = verses[byId.get(c.verse)!];
    if (clean.get(c.verse) !== tokens(verse.text).length) continue;
    if (c.stage >= intervals.length) cards.delete(c.id);
    else cards.set(c.id, { ...c, stage: c.stage + 1, due: day(now, intervals[c.stage]) });
  }
  return Array.from(cards.values());
}
export function queue(cards: Card[], today = day()) {
  const sorted = cards.slice().sort((a, b) => a.due.localeCompare(b.due) || b.count - a.count);
  return [...new Set(sorted.filter((c) => c.due <= today).map((c) => c.verse))];
}

// Compare text only when the user requests a similar-verse exercise.
let corpus: string[][] | undefined;
export function similar(verse: Verse) {
  const words = tokens(verse.text).map(key);
  corpus ??= verses.map((v) => tokens(v.text).map(key));
  let best = 0,
    candidate: Verse | undefined;
  corpus.forEach((other, i) => {
    if (Math.min(words.length, other.length) < 3 || Math.abs(words.length - other.length) > 3) return;
    let left = 0,
      right = 0;
    const len = Math.min(words.length, other.length);
    while (left < len && words[left] === other[left]) left++;
    if (left === len && words.length === other.length) return;
    while (left + right < len && words[words.length - 1 - right] === other[other.length - 1 - right])
      right++;
    const score = (left + right) / Math.max(words.length, other.length);
    if (Math.max(left, right) >= 2 && score >= 0.5 && score > best) {
      best = score;
      candidate = verses[i];
    }
  });
  return candidate;
}

export function voiceMatches(words: import('./speech').Word[]) {
  const phrase = words.map((w) => (w.confidence >= 0.8 ? key(w.text) : ''));
  if (phrase.length < 3 || phrase.some((w) => !w)) return [];
  corpus ??= verses.map((v) => tokens(v.text).map(key));
  const query = ' ' + phrase.join(' ') + ' ';
  return verses.filter((_, i) => (' ' + corpus![i].join(' ') + ' ').includes(query)).slice(0, 8);
}

// A switch needs a unique continuation, not simply a familiar shared opening.
export function detectSwitch(p: Passage, rows: Finding[]) {
  const found: { source: Verse; target: Verse; index: number }[] = [];
  const heard = rows.filter((r) => r.heard && r.kind !== 'repeat' && r.kind !== 'corrected');
  const used = new Set<string>();
  for (let i = 0; i < heard.length; i++) {
    const r = heard[i];
    if (r.kind !== 'changed' && r.kind !== 'extra' && r.kind !== 'uncertain') continue;
    const { verse: source, index } = locate(p, r);
    if (used.has(idOf(source))) continue;
    used.add(idOf(source));
    const local = tokens(source.text).map(key);
    const start = i - index;
    if (start < 0) continue;
    const phrase = heard.slice(start, start + local.length).filter((t) => locate(p, t).verse === source);
    if (phrase.length < 4 || phrase[0].index !== r.index - index) continue;
    const matching = phrase.map((w) => (w.heard!.confidence >= 0.8 ? key(w.heard!.text) : ''));
    if (matching.some((x) => !x)) continue;
    const differences = matching.filter((w, j) => w !== local[j]).length;
    const full = matching.length === local.length;
    if (!differences || matching.length - differences < 2) continue;
    corpus ??= verses.map((v) => tokens(v.text).map(key));
    const candidates = corpus.flatMap((other, j) => {
      if (full && other.length === local.length && matching.every((w, n) => w === other[n])) return [j];
      if (index < 2 || matching.length - index < 2 || differences < 2) return [];
      const segment = matching.slice(index - 2, index + 3);
      return (' ' + other.join(' ') + ' ').includes(' ' + segment.join(' ') + ' ') ? [j] : [];
    });
    if (candidates.length !== 1) continue;
    const target = verses[candidates[0]];
    if (idOf(target) === idOf(source)) continue;
    found.push({ source, target, index });
    used.add(idOf(source));
  }
  return found;
}
