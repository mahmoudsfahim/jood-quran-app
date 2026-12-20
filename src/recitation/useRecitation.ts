import { stableCue, type Cue } from './live';
import { useState, useRef, useEffect } from 'react';
import { recordingService } from '../services/recordingService';
import { storageService } from '../services/storageService';
import { audioPlayerService } from '../services/audioService';
import type { Finding } from './align';
import { samples } from './client';
import { available, requestAudio, type Switch } from './online';
import { idOf, locate, updateCards, byId, verses, type Verse, type Passage } from './practice';
export function useRecitation(p: Passage, blind: boolean) {
  const { s: surah, v: ayah } = p.items[0];
  const last = p.items[p.items.length - 1];
  const assisted = useRef(false);
  const [slow, setSlow] = useState(false);
  const [cards, setCards] = useState(() => storageService.getProgress().reviewCards || []);
  function remove(id: string) {
    const progress = storageService.getProgress();
    const filtered = (progress.reviewCards || []).filter((c) => c.id !== id);
    storageService.saveProgress({
      ...progress,
      reviewCards: filtered,
      spotsUnderReviewCount: filtered.length,
    });
    setCards(filtered);
  }
  const [recording, setRecording] = useState(recordingService.getState());
  useEffect(() => {
    if (!blind) assisted.current = true;
  }, [blind]);
  const [status, setStatus] = useState<'checking' | 'absent' | 'ready'>('checking');
  const [stream, setStream] = useState(false);
  const [switches, setSwitches] = useState<Switch[]>([]);
  const upload = useRef<AbortController | null>(null);
  const probe = useRef<AbortController | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [starting, setStarting] = useState(false);
  const [hits, setHits] = useState<Verse[]>([]);
  const [cue, setCue] = useState<Cue>();
  const [live, setLive] = useState<number[]>([]);
  const [result, setResult] = useState<Finding[]>([]);
  const [deferred, setDeferred] = useState(false);
  const generation = useRef(0);
  const clip = useRef<Blob | null>(null);
  async function check() {
    probe.current?.abort();
    const c = (probe.current = new AbortController());
    setStatus('checking');
    const timer = setTimeout(() => c.abort(), 7000);
    const ok = navigator.onLine && (await available(c.signal).catch(() => false));
    clearTimeout(timer);
    if (probe.current === c) setStatus(ok ? 'ready' : 'absent');
  }
  useEffect(() => {
    const unsub = recordingService.subscribe(setRecording);
    void check();
    window.addEventListener('online', check);
    window.addEventListener('offline', check);
    return () => {
      probe.current?.abort();
      probe.current = null;
      window.removeEventListener('online', check);
      window.removeEventListener('offline', check);
      unsub();
    };
  }, []);
  function clear() {
    generation.current++;
    upload.current?.abort();
    setSwitches([]);
    clip.current = null;
    recordingService.clearRecording();
    setHits([]);
    setResult([]);
    setError('');
    setLive([]);
    setCue(undefined);
    setBusy(false);
    setStarting(false);
    setDeferred(false);
  }
  useEffect(() => {
    clear();
    return () => {
      generation.current++;
      upload.current?.abort();
      recordingService.clearRecording();
    };
  }, [surah, ayah, last.s, last.v]);

  async function toggle() {
    if (recording.isRecording) {
      upload.current?.abort();
      recordingService.stopRecording();
      return;
    }
    clear();
    assisted.current = !blind;
    setStarting(true);
    audioPlayerService.pause();
    const id = generation.current;
    const enabled = stream && status === 'ready';
    const blocks = new Float32Array(enabled ? 16 * 16000 : 0);
    let size = 0,
      running = false,
      stopped = false,
      start = 0;
    let stable: number[] = [];
    let previous: Cue[] = [];
    const ok = await recordingService.startRecording(
      enabled
        ? async (block) => {
            if (stopped || id !== generation.current) return;
            if (size + block.length > blocks.length) {
              stopped = true;
              setDeferred(true);
              return;
            }
            blocks.set(block, size);
            size += block.length;
            if (running || size < 48000 || size % 48000 !== 0) return;
            running = true;
            const length = size;
            try {
              const { live: points, cues = [] } = await requestAudio(
                'live',
                p,
                blocks.slice(0, length),
                false,
                (upload.current = new AbortController()),
                start,
              );
              if (id !== generation.current || !recordingService.getState().isRecording) return;
              setLive(stable.concat(points));
              setCue(stableCue(previous, cues));
              previous = cues;
              if (length >= 12 * 16000) {
                if (!points.length) {
                  stopped = true;
                  setDeferred(true);
                  return;
                }
                start = Math.min(p.positions.length - 1, Math.max(start, points[points.length - 1] - 8));
                stable = stable.concat(points.filter((n) => n < start));
                previous = [];
                blocks.copyWithin(0, length - 48000, size);
                size -= length - 48000;
              }
            } catch {
              if (id === generation.current) {
                stopped = true;
                setDeferred(true);
              }
            } finally {
              running = false;
            }
          }
        : undefined,
    );
    if (id === generation.current) {
      setStarting(false);
      if (ok && (!enabled || !recordingService.liveAvailable)) setDeferred(true);
    }
  }
  async function evaluate(search = false) {
    const blob = recording.audioBlob;
    if (!blob || busy || status !== 'ready' || clip.current === blob) return;
    const id = generation.current;
    const valid = () => id === generation.current;
    setBusy(true);
    setError('');
    try {
      const pcm = await samples(blob);
      if (!valid()) return;
      const data = await requestAudio(
        search ? 'search' : 'review',
        p,
        pcm,
        slow,
        (upload.current = new AbortController()),
      );
      if (!valid()) return;
      if (search) {
        const found = data.search.map((id) => verses[byId.get(id)!]).filter(Boolean);
        setHits(found);
        if (!found.length) setError('لم نجد تطابقًا واضحًا. سجّل ثلاث كلمات متتالية أو أكثر من آية واحدة.');
        else assisted.current = true;
        return;
      }
      const findings = data.rows;
      setSwitches(data.switches || []);
      setResult(findings);
      clip.current = blob;
      const updated = updateCards(
        storageService.getProgress().reviewCards || [],
        p,
        findings,
        blind && !assisted.current,
      );
      setCards(updated);
      const covered = new Set(
        findings.filter((r) => r.kind === 'match').map((r) => idOf(locate(p, r).verse)),
      );
      for (const r of findings)
        if (r.kind === 'uncertain' && !r.heard) covered.delete(idOf(locate(p, r).verse));
      storageService.recordEvaluation(
        {
          endSurah: last.s,
          endAyah: last.v,
          completed: covered.size,
          timestamp: new Date().toISOString(),
          surahNumber: surah,
          ayahNumber: ayah,
          audioDurationSeconds: pcm.length / 16000,
          matches: findings.filter((r) => r.kind === 'match').length,
          review: findings.filter((r) => ['extra', 'missing', 'changed'].includes(r.kind)).length,
          uncertain: findings.filter((r) => r.kind === 'uncertain').length,
        },
        updated,
      );
    } catch (e) {
      if (valid())
        setError(
          e instanceof Error && /[ء-ي]/.test(e.message)
            ? e.message
            : 'تعذّر تحليل الصوت. أعد التسجيل في مكان هادئ.',
        );
    } finally {
      if (valid()) setBusy(false);
    }
  }
  return {
    hits,
    slow,
    setSlow,
    cards,
    remove,
    recording,
    status,
    stream,
    setStream,
    switches,
    check,
    error,
    live,
    cue,
    result,
    busy,
    starting,
    deferred,
    clear,
    toggle,
    evaluate,
  };
}
