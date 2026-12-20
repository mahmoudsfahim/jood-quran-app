import { key, type Finding } from '../src/recitation/align';

// Conservative consonant comparison for internal gaps. This is not tajweed scoring.
function skeleton(value: string) {
  return key(
    value
      .normalize('NFC')
      .replace(/۾/g, 'م')
      .replace(/ُو(?![َُِّْ])/gu, '')
      .replace(/ِ[يى](?![َُِّْ])/gu, ''),
  )
    .replace(/[أإآؤئ]/g, 'ء')
    .replace(/[اى]/g, '')
    .replace(/ة/g, 'ه')
    .replace(/(.)\1+/gu, '$1');
}
function distance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next.push(Math.min(next[j] + 1, prev[j + 1] + 1, prev[j] + Number(a[i] !== b[j])));
    prev = next;
  }
  return prev[b.length];
}

export function needsCheck(rows: Finding[]) {
  const refs = rows.filter((x) => x.expected);
  return (
    refs.length >= 4 &&
    refs.length <= 12 &&
    refs.slice(1, -1).some((r) => r.kind === 'uncertain' && !r.heard)
  );
}
export function secondPass(rows: Finding[], phones: string): Finding[] {
  if (!needsCheck(rows) || !phones || phones.length > 600) return rows;
  const refs = rows.filter((x) => x.expected);
  const target = refs.map((x) => skeleton(x.expected!));
  const heard = skeleton(phones);
  if (heard.length < 6 || target.some((t) => !t)) return rows;
  const score = (a: string[]) => distance(a.join(''), heard);
  const full = score(target);
  const alternatives = target.map((_, i) => score(target.filter((_, j) => j !== i)));
  const plausible = (i: number, n: number) =>
    n <= 1 && full - n >= 2 && alternatives.every((x, j) => j === i || x > n);
  for (let i = 1; i < refs.length - 1; i++) {
    const gap = refs[i];
    if (gap.kind !== 'uncertain' || gap.heard) continue;
    const prev = rows[rows.indexOf(gap) - 1];
    if (prev.kind === 'extra' && prev.index === gap.index && prev.heard) {
      const spoken = skeleton(prev.heard.text);
      const replaced = score(target.map((w, j) => (j === i ? spoken : w)));
      if (
        spoken.length >= 3 &&
        replaced <= 1 &&
        full - replaced >= 2 &&
        Math.min(...alternatives) > replaced
      ) {
        return rows
          .filter((r) => r !== prev)
          .map((r) => (r === gap ? { ...r, kind: 'changed', heard: prev.heard } : r));
      }
      continue;
    }
    if (target[i].length < 2 || !plausible(i, alternatives[i])) continue;
    // Don't displace a neighboring substitution unless the spoken neighbor
    // is itself present in the independent phone path.
    const neighbor = refs[i - 1];
    if (neighbor.kind === 'changed' && !heard.includes(target[i - 1])) continue;
    return rows.map((r) =>
      r === gap
        ? { ...r, kind: 'missing' }
        : r === neighbor && r.kind === 'changed'
          ? { ...r, kind: 'uncertain' }
          : r,
    );
  }
  return rows;
}
