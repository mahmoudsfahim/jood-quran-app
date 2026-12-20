import type { Finding } from './align';

export type Cue = { index: number; kind: 'missing' | 'changed' | 'extra' };

// Never alert on uncertain words, repetitions, a trailing pause or the
// unspoken prefix of a sliding window. Require an anchor on each side.
export function liveSnapshot(rows: Finding[], start: number) {
  const live = rows.filter((r) => r.kind === 'match').map((r) => r.index + start);
  const cues: Cue[] = [];
  const strong = (row?: Finding) => row?.kind === 'match' && (row.heard?.confidence ?? 0) >= 0.9;
  for (let i = 1; i < rows.length - 1; i++) {
    const r = rows[i];
    if (r.kind !== 'missing' && r.kind !== 'changed' && r.kind !== 'extra') continue;
    if (!strong(rows[i - 1]) || !strong(rows[i + 1])) continue;
    if (r.kind !== 'missing' && (r.heard?.confidence ?? 0) < 0.9) continue;
    cues.push({ index: start + r.index, kind: r.kind });
  }
  return { live, cues };
}

// Two independent snapshots of an extending audio window must agree.
// Tentative feedback is not a source of review cards.
export function stableCue(previous: Cue[], current: Cue[]) {
  return current
    .slice()
    .reverse()
    .find((c) => previous.some((p) => p.kind === c.kind && p.index === c.index));
}
