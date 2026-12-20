import type { Cue } from './live';
import type { Finding } from './align';
import type { Verse } from './practice';
import { idOf, type Passage } from './practice';

const base = import.meta.env.VITE_JOOD_API_ORIGIN || location.origin;
function endpoint(action: string) {
  const url = new URL('/api/v1/' + action, base);
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))
    throw Error('يلزم اتصال آمن بخادم جود.');
  return url;
}
const options = {
  credentials: 'omit',
  cache: 'no-store',
  redirect: 'error',
  referrerPolicy: 'no-referrer',
} as const;
export async function available(signal: AbortSignal) {
  const response = await fetch(endpoint('health'), { ...options, signal });
  return response.ok && (await response.json()).service === 'jood-v1';
}
export type Switch = { source: Verse; target: Verse; index: number };
export async function requestAudio(
  action: 'live' | 'review' | 'search',
  p: Passage,
  pcm: Float32Array,
  slow: boolean,
  controller: AbortController,
  start = 0,
) {
  const timeout = setTimeout(() => controller.abort(), action === 'live' ? 10000 : 180000);
  try {
    const audio = new Float32Array(pcm);
    const response = await fetch(endpoint(action), {
      ...options,
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Jood-Start': idOf(p.items[0]),
        'X-Jood-End': idOf(p.items[p.items.length - 1]),
        'X-Jood-Slow': slow ? '1' : '0',
        'X-Jood-Index': String(start),
      },
      body: audio,
    });
    if (response.status === 422)
      throw Error('الصوت غير واضح أو لا يطابق المقطع. راجع اختيارك وأعد التسجيل.');
    if (response.status === 429) throw Error('الخادم مشغول. حاول مرة أخرى بعد قليل.');
    if (response.status === 413) throw Error('المقطع طويل. اختر مقطعًا أقصر.');
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!Array.isArray(data?.[action === 'review' ? 'rows' : action])) throw Error();
    return data as {
      rows: Finding[];
      switches: Switch[];
      live: number[];
      cues?: Cue[];
      search: string[];
    };
  } catch (e) {
    if (e instanceof Error && /[ء-ي]/.test(e.message)) throw e;
    throw Error('تعذّر الاتصال بخادم جود. تحقق من الإنترنت وأعد المحاولة بنفس التسجيل.');
  } finally {
    clearTimeout(timeout);
  }
}
