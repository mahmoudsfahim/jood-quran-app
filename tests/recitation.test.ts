import test from 'node:test';
import assert from 'node:assert/strict';
import { align, report, key, tokens } from '../src/recitation/align';
import { decode, features, audible } from '../src/recitation/speech';
import { acousticReview } from '../src/recitation/acoustics';
import { storageService } from '../src/services/storageService';
import hafs from '../src/recitation/hafs.json';
import { SURAHS_LIST } from '../src/data/surahsData';
import alphabet from '../src/recitation/vocab.json';

const words = (s: string) =>
  s.split(' ').map((text, i) => ({ text, start: i, end: i + 0.85, confidence: 0.99 }));
const ref = hafs[111][0];
test('complete local reference', () => {
  assert.equal(hafs.length, 114);
  assert.equal(hafs.flat().length, 6236);
  hafs.forEach((chapter, i) => assert.equal(chapter.length, SURAHS_LIST[i].numberOfAyahs));
  for (const verse of hafs.flat()) assert.ok(tokens(verse).length);
  assert.equal(key('ٱلْعَـٰلَمِينَ'), 'العلمين');
});
test('word alignment without reference prompting', () => {
  for (const [s, expected] of [
    ['قل هو الله أحد', 'match match match match'],
    ['قل الله أحد', 'match missing match match'],
    ['قل هو هو الله أحد', 'match repeat match match match'],
    ['قل هو ثم الله أحد', 'match match extra match match'],
    ['قل هو الله الصمد', 'match match match changed'],
    ['قل هو الله', 'match match match uncertain'],
  ])
    assert.equal(
      report(ref, words(s))
        .map((x) => x.kind)
        .join(' '),
      expected,
    );
  assert.equal(align(ref, words('قل هو'), true).length, 2);
});
test('unclear, unrelated, silence and restarts', () => {
  const input = words('قل هو الله أحد');
  input[1].confidence = 0.2;
  assert.equal(report(ref, input)[1].kind, 'uncertain');
  assert.throws(() => report(ref, []));
  assert.throws(() => report(ref, words('الحمد لله رب العالمين')));
  assert.throws(() =>
    report(
      ref,
      input.map((w) => ({ ...w, confidence: 0.1 })),
    ),
  );
  const corrected = words('قل هو ثم الله أحد');
  corrected[2].end = 2.3;
  assert.equal(report(ref, corrected)[2].kind, 'corrected');
  assert.equal(audible(new Float32Array(16000)), false);
  assert.equal(audible(Float32Array.from({ length: 16000 }, (_, i) => (i % 2 ? 0.1 : -0.1))), false);
});
test('CTC blanks, repeated tokens, normalized filter bank and non-grading diagnostics', () => {
  const ids = ['ب', 'ب', '', 'ب', ' ', 'ت'].map((x) => (x ? alphabet.indexOf(x) : alphabet.length));
  const scores = new Float32Array(ids.length * 63).fill(-20);
  ids.forEach((v, i) => (scores[i * 63 + v] = 0));
  assert.deepEqual(
    decode(scores, ids.length).map((x) => x.text),
    ['بب', 'ت'],
  );
  const pcm = Float32Array.from({ length: 16000 }, (_, i) => 0.15 * Math.sin(i * 0.1));
  const f = features(pcm, new Float32Array(80 * 257).fill(0.01));
  assert.equal(f.frames, 100);
  assert.ok(f.data.every(Number.isFinite));
  const measurements = acousticReview(report('إِنَّ', words('إن')), pcm);
  assert.ok(measurements.some((m) => m.rule === 'ghunna'));
  assert.ok(measurements.every((m) => !('score' in m)));
});
test('legacy simulated scores cannot unlock real progress', () => {
  const old = { totalEvaluationsCount: 25, history: [{ overallScore: 100 }], lastPracticedAyah: 3 };
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (k: string) => (k.endsWith('v1') ? JSON.stringify(old) : null) },
    configurable: true,
  });
  const progress = storageService.getProgress();
  assert.equal(progress.lastPracticedAyah, 3);
  assert.equal(progress.totalEvaluationsCount, 0);
  assert.deepEqual(progress.history, []);
});
test('each supported research feature is independent of grading', () => {
  const pcm = Float32Array.from({ length: 64000 }, (_, i) => 0.25 * Math.sin(i * 0.115));
  const x = acousticReview(report('آ إِنَّ قَدْ', words('آ إن قد')), pcm);
  for (const rule of ['articulation', 'ghunna', 'madd', 'qalqala'])
    assert.ok(x.some((m) => m.rule === rule));
  assert.deepEqual(acousticReview(report('آ', words('آ')), new Float32Array(16000)), []);
});
test('restarting a phrase does not invent extra words', () => {
  const rows = report(ref, words('قل هو الله أحد قل هو الله أحد'));
  assert.deepEqual(
    rows.slice(0, 4).map((r) => r.kind),
    Array(4).fill('repeat'),
  );
  assert.throws(() => report(ref, words('الله نور السماوات والأرض')));
});

import {
  voiceMatches,
  pageVerses,
  pageOf,
  byId,
  passage,
  idOf,
  verses,
  similar,
  locate,
  updateCards,
  queue,
} from '../src/recitation/practice';
test('all pages partition the reference in order and span chapter boundaries', () => {
  const pages = Array.from({ length: 604 }, (_, i) => pageVerses(i + 1));
  assert.deepEqual(pages.flat(), verses);
  assert.deepEqual(pages[603].map(idOf).slice(-2), ['114:5', '114:6']);
  pages.forEach((arr, i) => arr.forEach((v) => assert.equal(pageOf(byId.get(idOf(v))!), i + 1)));
  const p = passage(pages[603]);
  const result = report(p.text, words(tokens(p.text).map(key).join(' ')));
  assert.equal(result.filter((r) => r.kind === 'match').length, p.positions.length);
  assert.equal(idOf(locate(p, result.at(-1)!).verse), '114:6');
  assert.equal(idOf(similar(verses[byId.get('94:5')!])!), '94:6');
});
test('a dropped space is recoverable only with acoustic anchors', () => {
  const a = words('قل نعبدهو الله أحد');
  const b = report(
    ref,
    a.map((w, i) => (i === 1 ? { ...w, anchors: [0, 0.1, 0.2, 0.3, 0.4, 0.5] } : w)),
  );
  assert.deepEqual(
    b.map((r) => r.kind),
    ['match', 'extra', 'match', 'match', 'match'],
  );
  assert.equal(b[1].index, 1);
  assert.equal(b[2].heard?.start, 1.4);
  assert.equal(report(ref, words('قل هو اللله أحد'))[2].kind, 'uncertain');
});
test('review queue respects hints, uncertain words, dates and recurring errors', () => {
  const p = passage([pageVerses(604)[0]]);
  const issue = report(ref, words('قل الله أحد'));
  const clean = report(ref, words('قل هو الله أحد'));
  const date = new Date(2026, 0, 1, 12);
  let cards = updateCards([], p, issue, true, date);
  assert.deepEqual(queue(cards, '2026-01-01'), ['112:1']);
  assert.equal(cards[0].index, 1);
  assert.deepEqual(updateCards(cards, p, clean, false, date), cards);
  assert.equal(updateCards(cards, p, issue, true, date)[0].count, 2);
  const low = words('قل هو الله أحد');
  low[2].confidence = 0.1;
  assert.deepEqual(updateCards(cards, p, report(ref, low), true, date), cards);
  for (const expected of [2, 5, 12, 26]) {
    cards = updateCards(cards, p, clean, true, date);
    assert.equal(cards[0].due, '2026-01-' + String(expected).padStart(2, '0'));
    assert.deepEqual(updateCards(cards, p, clean, true, date), cards);
    date.setDate(expected);
  }
  assert.deepEqual(updateCards(cards, p, clean, true, date), []);
});
test('voice lookup requires confident consecutive words', () => {
  assert.equal(idOf(voiceMatches(words('قل هو الله أحد'))[0]), '112:1');
  assert.deepEqual(voiceMatches(words('قل هو')), []);
  const low = words('قل هو الله');
  low[1].confidence = 0.2;
  assert.deepEqual(voiceMatches(low), []);
});

import { prepareReading } from '../src/recitation/pauses';
import { transcribe } from '../src/recitation/client';
test('slow mode shortens multiple pauses and restores word and letter timing', async () => {
  const pcm = new Float32Array(16000 * 6);
  pcm.fill(0.2, 16000, 32000);
  pcm.fill(0.2, 64000, 80000);
  const original = pcm.slice();
  const { audio, restore } = prepareReading(pcm);
  assert.equal(audio.length, 3.2 * 16000);
  assert.deepEqual(pcm, original);
  const word = { ...words('الله')[0], start: 1.2, end: 2.1, anchors: [0, 0.7] };
  const mapped = restore(word);
  assert.equal(mapped.start, 1.8);
  assert.equal(mapped.end, 4.3);
  assert.ok(Math.abs(mapped.anchors![1] - 2.3) < 0.001);
  const seen: number[] = [];
  const reader = {
    run: async (a?: Float32Array) => {
      seen.push(a!.length);
      return [word];
    },
  };
  assert.deepEqual(await transcribe(reader, pcm, () => true), [word]);
  assert.deepEqual(await transcribe(reader, pcm, () => true, true), [mapped]);
  assert.deepEqual(seen, [pcm.length, audio.length]);
});
test('quiet speech gets bounded gain while silence and short gaps stay safe', () => {
  const soft = Float32Array.from({ length: 16000 }, (_, i) => Math.sin(i * 0.1) * 0.01);
  const prepared = prepareReading(soft);
  assert.ok(audible(prepared.audio));
  assert.ok(Math.abs(prepared.audio[15] - 6 * soft[15]) < 1e-7);
  assert.equal(audible(prepareReading(new Float32Array(64000)).audio), false);
  const normal = new Float32Array(16000).fill(0.25);
  normal.fill(0, 320, 15000);
  assert.equal(prepareReading(normal).audio, normal);
});

import { detectSwitch } from '../src/recitation/practice';
test('consecutive omissions require two strong boundaries', () => {
  assert.deepEqual(
    report(ref, words('قل أحد')).map((r) => r.kind),
    ['match', 'missing', 'missing', 'match'],
  );
  assert.deepEqual(
    report(ref, words('قل هو'))
      .slice(-2)
      .map((r) => r.kind),
    ['uncertain', 'uncertain'],
  );
});
test('restarted phrase with a correction does not add an error card', () => {
  const rows = report(ref, words('قل هو ثم قل هو الله أحد'));
  assert.ok(rows.some((r) => r.kind === 'corrected'));
  assert.deepEqual(updateCards([], passage([pageVerses(604)[0]]), rows, true), []);
});
test('distinct similar verse is suggested only for a confident alternative', () => {
  const src = verses[byId.get('94:5')!],
    alt = verses[byId.get('94:6')!];
  const p = passage([src]);
  const audio = words(tokens(alt.text).map(key).join(' '));
  assert.equal(idOf(detectSwitch(p, report(src.text, audio))[0].target), '94:6');
  audio[0].confidence = 0.4;
  assert.deepEqual(detectSwitch(p, report(src.text, audio)), []);
  assert.deepEqual(detectSwitch(p, report(src.text, words(tokens(src.text).map(key).join(' ')))), []);
});

test('joined words around a gap need exact fragments, strong context and character timing', () => {
  const text = 'قال لهم هذا رسول كريم';
  const reading = words('قال لهمرسول كريم');
  const joined = { ...reading[1], anchors: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] };
  const check = (middle: typeof joined) => report(text, [reading[0], middle, reading[2]]);
  const result = check(joined);
  assert.deepEqual(
    result.map((r) => r.kind),
    ['match', 'uncertain', 'missing', 'uncertain', 'match'],
  );
  assert.equal(result[3].heard?.start, 1.3);
  assert.equal(result[2].expected, 'هذا');
  for (const invalid of [
    { ...joined, confidence: 0.4 },
    { ...joined, anchors: [] },
    { ...joined, text: 'لهمكسول' },
  ]) {
    assert.ok(!check(invalid).some((r) => r.kind === 'missing'));
  }
  const repeat = { ...joined, text: 'للهمرسول', anchors: [0, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8] };
  assert.equal(check(repeat)[2].kind, 'missing');
  assert.ok(
    !check({ ...repeat, anchors: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7] }).some(
      (r) => r.kind === 'missing',
    ),
  );
});

import { needsCheck, secondPass } from '../backend/second-pass';
import { reviewGap } from '../backend/reviewer';
import type { Finding } from '../src/recitation/align';

test('secondary check needs an internal gap and cannot downgrade a complete reading', () => {
  const clean = report(ref, words('قل هو الله أحد'));
  assert.equal(needsCheck(clean), false);
  assert.equal(secondPass(clean, 'قل الله أحد'), clean);
  assert.equal(needsCheck(report(ref, words('قل هو الله'))), false);
  const gap: Finding[] = clean.map((r, i) =>
    i === 2 ? { index: i, kind: 'uncertain', expected: r.expected } : r,
  );
  assert.equal(needsCheck(gap), true);
  for (const phones of ['', 'قل هو الله أحد', 'كلمات مختلفة تماما', 'ا'.repeat(610)])
    assert.equal(secondPass(gap, phones), gap);
  assert.equal(secondPass(gap, 'قُل هُوَ ءَحَد')[2].kind, 'missing');
  assert.equal(gap[2].kind, 'uncertain');
});
test('duplicate alternatives do not force an omission verdict', () => {
  const r = report('قال رب رب العالمين', words('قال رب رب العالمين'));
  r[1] = { index: 1, kind: 'uncertain', expected: 'رب' };
  assert.equal(secondPass(r, 'قال رب العالمين'), r);
});
test('a substitute needs independent evidence and keeps playback timing', () => {
  const r = report(hafs[104][1], words('ألم يجعل نجعل فى تضليل'));
  const sample = r[2].heard;
  r.splice(
    2,
    1,
    { kind: 'extra', index: 2, heard: sample },
    { kind: 'uncertain', index: 2, expected: 'كيدهم' },
  );
  const fixed = secondPass(r, 'ءَلَم يَجعَل نَجعَل فِۦ تَضلِۦل');
  assert.equal(fixed.length, 5);
  assert.equal(fixed[2].kind, 'changed');
  assert.equal(fixed[2].heard, sample);
  assert.equal(secondPass(r, 'ألم يجعل كيدهم في تضليل'), r);
});
test('disabled and unavailable phoneme workers preserve first pass', async () => {
  const old = process.env.JOOD_PHONEMES_DIR,
    exe = process.env.JOOD_PYTHON;
  const r = report(ref, words('قل هو الله أحد'));
  r[1] = { kind: 'uncertain', expected: 'هو', index: 1 };
  const pcm = new Float32Array(16000);
  try {
    delete process.env.JOOD_PHONEMES_DIR;
    assert.equal((await reviewGap(r, pcm)).check, 'skipped');
    process.env.JOOD_PHONEMES_DIR = 'invalid';
    process.env.JOOD_PYTHON = '/nonexistent/jood-python';
    assert.equal((await reviewGap(r, new Float32Array(320001))).check, 'skipped');
    assert.deepEqual(await reviewGap(r, pcm), { rows: r, check: 'unavailable' });
  } finally {
    if (old === undefined) delete process.env.JOOD_PHONEMES_DIR;
    else process.env.JOOD_PHONEMES_DIR = old;
    if (exe === undefined) delete process.env.JOOD_PYTHON;
    else process.env.JOOD_PYTHON = exe;
  }
});

import { liveSnapshot, stableCue } from '../src/recitation/live';
test('live notices need agreement, never expose the missing word, and clear after recovery', () => {
  const snapshot = (s: string) => liveSnapshot(align(ref, words(s), true), 12);
  const miss = snapshot('قل الله أحد');
  assert.deepEqual(miss.cues, [{ kind: 'missing', index: 13 }]);
  assert.equal(stableCue([], miss.cues), undefined);
  assert.deepEqual(stableCue(miss.cues, miss.cues), miss.cues[0]);
  assert.equal(stableCue(miss.cues, snapshot('قل ثم الله أحد').cues), undefined);
  assert.equal(stableCue(miss.cues, snapshot('قل الله أحد قل هو الله أحد').cues), undefined);
  assert.deepEqual(snapshot('قل هو').cues, []);
  assert.deepEqual(snapshot('قل هو هو الله أحد').cues, []);
  assert.deepEqual(snapshot('قل هو ثم الله أحد').cues, [{ kind: 'extra', index: 14 }]);
  const weak = words('قل الله أحد');
  weak[1].confidence = 0.84;
  assert.deepEqual(liveSnapshot(align(ref, weak, true), 0).cues, []);
});
test('a fully repaired internal edit never becomes a new review card', () => {
  const p = passage([pageVerses(604)[0]]);
  for (const s of ['قل الله أحد', 'قل هو ثم أحد', 'قل هو ثم الله أحد']) {
    const corrected = report(ref, words(s + ' قل هو الله أحد'));
    assert.ok(
      corrected.some((r) => r.kind === 'corrected'),
      s,
    );
    assert.deepEqual(updateCards([], p, corrected, true), []);
    assert.equal(updateCards([], p, report(ref, words(s)), true).length, 1);
  }
  assert.ok(report(ref, words('قل هو ثم أحد قل هو غير أحد')).some((r) => r.kind === 'changed'));
});
test('a pause followed by a clear full restart repairs a noisy first take', () => {
  const w = words('قل نعبد هو الله أحد قل هو الله أحد');
  [0.62, 0.69, 0.31, 0.81, 0.59].forEach((c, i) => (w[i].confidence = c));
  const hasExtra = () => align(ref, w).some((r) => r.kind === 'extra');
  assert.ok(hasExtra());
  for (const word of w.slice(5)) {
    word.start += 3;
    word.end += 3;
  }
  assert.equal(hasExtra(), false);
  w.pop();
  assert.throws(() => report(ref, w), /تعذّر تحديد موضع التلاوة/);
});
