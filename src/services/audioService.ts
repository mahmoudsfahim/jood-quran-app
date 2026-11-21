import { getReciterAudioUrl, TRUSTED_RECITERS } from '../data/recitersData';
import { SURAHS_LIST } from '../data/surahsData';

export interface ChapterVerseTiming {
  verseNumber: number;
  timestampFromMs: number;
  timestampToMs: number;
  segments?: [number, number, number][]; // [wordIndex, startMs, endMs]
}

export interface ChapterAudioData {
  audioUrl: string;
  timestamps: ChapterVerseTiming[];
}

export interface AudioBoundaries {
  startSec: number;
  endSec: number;
  duration: number;
}

export interface AudioPlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  surahNumber: number;
  ayahNumber: number;
  reciterId: string;
  playbackSpeed: number;
  repeatMode: 'none' | 'single' | 'range' | 'three_times';
  currentRepeatCount: number;
  activeWordIndex: number;
  playSurahMode: boolean; // Continuous playback of full surah
  isContinuousSurahStream: boolean; // Seamless studio stream active
  isLoadingAudio: boolean;
}

export type PlaybackListener = (state: AudioPlaybackState) => void;

/**
 * High-precision silence boundary detector using Web Audio API PCM analysis.
 * Scans the audio waveform to identify the exact millisecond where speech begins and ends,
 * completely stripping away trailing and leading dead air.
 */
class AudioBoundaryDetector {
  private cache = new Map<string, AudioBoundaries>();
  private audioCtx: AudioContext | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  async getBoundaries(url: string): Promise<AudioBoundaries | null> {
    if (this.cache.has(url)) {
      return this.cache.get(url)!;
    }

    const ctx = this.getAudioContext();
    if (!ctx) return null;

    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

      const channel = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;
      const threshold = 0.007; // Speech threshold

      // 1. Scan from start to find speech beginning
      let startSample = 0;
      for (let i = 0; i < channel.length; i++) {
        if (Math.abs(channel[i]) > threshold) {
          // Keep 40ms pre-pad for natural onset
          startSample = Math.max(0, i - Math.floor(sampleRate * 0.04));
          break;
        }
      }

      // 2. Scan from end backwards to find speech ending
      let endSample = channel.length - 1;
      for (let i = channel.length - 1; i >= 0; i--) {
        if (Math.abs(channel[i]) > threshold) {
          // Keep 70ms post-pad for natural reverb decay
          endSample = Math.min(channel.length - 1, i + Math.floor(sampleRate * 0.07));
          break;
        }
      }

      const boundaries: AudioBoundaries = {
        startSec: startSample / sampleRate,
        endSec: endSample / sampleRate,
        duration: audioBuffer.duration
      };

      this.cache.set(url, boundaries);
      return boundaries;
    } catch {
      return null;
    }
  }
}

const boundaryDetector = new AudioBoundaryDetector();

class AudioPlayerService {
  // Dual-audio element architecture for instant sample-accurate cross-swapping
  private audioA: HTMLAudioElement;
  private audioB: HTMLAudioElement;
  private activeIndex: 0 | 1 = 0;

  private currentSurah: number = 1;
  private currentAyah: number = 1;
  private reciterId: string = 'husary';
  private playbackSpeed: number = 1.0;
  private repeatMode: 'none' | 'single' | 'range' | 'three_times' = 'none';
  private currentRepeatCount: number = 0;
  private activeWordIndex: number = -1;
  private currentAyahTotalWords: number = 0;
  private playSurahMode: boolean = false;
  private isContinuousSurahStream: boolean = false;
  private isLoadingAudio: boolean = false;
  private surahTotalAyahs: number = 7;
  private listeners: Set<PlaybackListener> = new Set();
  private wordTimings: { wordIndex: number; startMs: number; endMs: number }[] = [];

  // Continuous Surah timings for gapless studio streams
  private surahVerseTimings: ChapterVerseTiming[] = [];
  private chapterCache: Map<string, ChapterAudioData> = new Map();

  // Gapless transition tracking
  private currentBoundaries: AudioBoundaries | null = null;
  private nextBoundaries: AudioBoundaries | null = null;
  private preloadedNextUrl: string = '';
  private isTransitioning: boolean = false;
  private rafId: number | null = null;

  constructor() {
    this.audioA = new Audio();
    this.audioB = new Audio();

    this.bindAudioEvents(this.audioA);
    this.bindAudioEvents(this.audioB);
  }

  private get audio(): HTMLAudioElement {
    return this.activeIndex === 0 ? this.audioA : this.audioB;
  }

  private get standbyAudio(): HTMLAudioElement {
    return this.activeIndex === 0 ? this.audioB : this.audioA;
  }

  private onTimeUpdate = () => {
    // 1. Continuous single-stream mode (Quranicaudio / Quran.com)
    if (this.playSurahMode && this.isContinuousSurahStream && this.surahVerseTimings.length > 0) {
      const currentMs = this.audio.currentTime * 1000;
      const currentVerse = this.surahVerseTimings.find(
        t => currentMs >= t.timestampFromMs && currentMs < t.timestampToMs
      );

      if (currentVerse && currentVerse.verseNumber !== this.currentAyah) {
        this.currentAyah = currentVerse.verseNumber;
        this.notify();
      }

      if (currentVerse?.segments && currentVerse.segments.length > 0) {
        const seg = currentVerse.segments.find(
          s => currentMs >= s[1] && currentMs <= s[2]
        );
        this.activeWordIndex = seg ? seg[0] : -1;
      }
    } else {
      // 2. Sample-accurate Silence Trimming for EveryAyah mode
      this.checkGaplessBoundaryTransition();
      this.updateActiveWord();
    }

    this.notify();
  };

  /**
   * Check if active playback has reached speech end, and trigger instant seamless swap
   */
  private checkGaplessBoundaryTransition() {
    if (!this.playSurahMode || this.isContinuousSurahStream || this.isTransitioning) return;
    if (this.currentAyah >= this.surahTotalAyahs) return;

    const currTime = this.audio.currentTime;
    const duration = this.audio.duration;

    // Use exact detected speech boundary if available, else conservative fallback
    const targetEndSec = this.currentBoundaries
      ? this.currentBoundaries.endSec
      : (duration > 2 ? duration - 1.2 : duration - 0.5);

    if (duration > 0 && currTime >= targetEndSec && targetEndSec > 1.0) {
      this.isTransitioning = true;
      this.triggerSeamlessSwap();
    }
  }

  /**
   * Instantaneous swap from active audio to standby audio with zero delay
   */
  private triggerSeamlessSwap() {
    const nextAyah = this.currentAyah + 1;
    const expectedUrl = getReciterAudioUrl(this.reciterId, this.currentSurah, nextAyah);

    const oldAudio = this.audio;
    const newAudio = this.standbyAudio;

    // Flip active pointer
    this.activeIndex = this.activeIndex === 0 ? 1 : 0;
    this.currentAyah = nextAyah;
    this.currentBoundaries = this.nextBoundaries;
    this.nextBoundaries = null;
    this.preloadedNextUrl = '';
    this.isTransitioning = false;
    this.wordTimings = [];
    this.activeWordIndex = -1;

    // Ensure standby audio starts precisely at speech onset (skipping leading silence)
    if (newAudio.src === expectedUrl || newAudio.src.endsWith(expectedUrl)) {
      if (this.currentBoundaries && this.currentBoundaries.startSec > 0.05) {
        try {
          newAudio.currentTime = this.currentBoundaries.startSec;
        } catch {}
      }
      newAudio.playbackRate = this.playbackSpeed;
      newAudio.play().catch(e => console.warn('Swap play error', e));
      oldAudio.pause();

      // Preload following ayah on the old audio
      this.preloadNextAyah();
      this.notify();
    } else {
      // If standby was not ready, direct load
      oldAudio.pause();
      this.loadAyah(this.currentSurah, nextAyah, undefined, true);
    }
  }

  private onPlay = () => {
    this.isLoadingAudio = false;
    this.startPrecisionLoop();
    this.notify();
  };

  private onPause = () => {
    this.stopPrecisionLoop();
    this.notify();
  };

  private onEnded = () => {
    this.handleTrackEnded();
  };

  private onLoadedMetadata = () => {
    this.notify();
  };

  private onError = (e: any) => {
    console.warn('Audio playback error', e);
    this.isLoadingAudio = false;
    this.notify();
  };

  private startPrecisionLoop() {
    if (this.rafId !== null) return;
    const loop = () => {
      this.checkGaplessBoundaryTransition();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private stopPrecisionLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private bindAudioEvents(el: HTMLAudioElement) {
    el.addEventListener('timeupdate', this.onTimeUpdate);
    el.addEventListener('play', this.onPlay);
    el.addEventListener('pause', this.onPause);
    el.addEventListener('ended', this.onEnded);
    el.addEventListener('loadedmetadata', this.onLoadedMetadata);
    el.addEventListener('error', this.onError);
  }

  private updateActiveWord() {
    if (this.wordTimings && this.wordTimings.length > 0) {
      const currentMs = this.audio.currentTime * 1000;
      const currentWord = this.wordTimings.find(t => currentMs >= t.startMs && currentMs <= t.endMs);
      if (currentWord) {
        this.activeWordIndex = currentWord.wordIndex;
        return;
      } else {
        const lastTiming = this.wordTimings[this.wordTimings.length - 1];
        if (lastTiming && currentMs > lastTiming.endMs) {
          this.activeWordIndex = lastTiming.wordIndex;
          return;
        }
      }
    }

    // Adaptive word progression fallback
    if (this.currentAyahTotalWords > 0 && this.audio.duration > 0) {
      const progress = Math.max(0, Math.min(0.99, this.audio.currentTime / this.audio.duration));
      this.activeWordIndex = Math.floor(progress * this.currentAyahTotalWords);
      return;
    }

    this.activeWordIndex = -1;
  }

  private async preloadNextAyah() {
    if (!this.playSurahMode || this.isContinuousSurahStream) return;
    const nextAyah = this.currentAyah + 1;
    if (nextAyah <= this.surahTotalAyahs) {
      const nextUrl = getReciterAudioUrl(this.reciterId, this.currentSurah, nextAyah);
      if (this.preloadedNextUrl === nextUrl) return;

      this.preloadedNextUrl = nextUrl;
      const standby = this.standbyAudio;
      standby.src = nextUrl;
      standby.preload = 'auto';
      standby.playbackRate = this.playbackSpeed;
      standby.load();

      // Analyze boundaries in background
      boundaryDetector.getBoundaries(nextUrl).then((bounds) => {
        if (bounds && this.preloadedNextUrl === nextUrl) {
          this.nextBoundaries = bounds;
        }
      });
    } else {
      this.preloadedNextUrl = '';
      this.nextBoundaries = null;
    }
  }

  private handleTrackEnded() {
    if (this.isContinuousSurahStream) {
      // Continuous Surah stream finished! If playSurahMode is on, proceed to next Surah!
      if (this.playSurahMode && this.currentSurah < 114) {
        const nextSurah = this.currentSurah + 1;
        const meta = SURAHS_LIST.find(s => s.number === nextSurah);
        const total = meta ? meta.numberOfAyahs : 7;
        this.playFullSurah(nextSurah, 1, total);
        return;
      }
      this.playSurahMode = false;
      this.notify();
      return;
    }

    if (this.repeatMode === 'single') {
      this.audio.currentTime = this.currentBoundaries ? this.currentBoundaries.startSec : 0;
      this.isTransitioning = false;
      this.audio.play().catch(() => {});
      return;
    }

    if (this.repeatMode === 'three_times') {
      if (this.currentRepeatCount < 2) {
        this.currentRepeatCount++;
        this.audio.currentTime = this.currentBoundaries ? this.currentBoundaries.startSec : 0;
        this.isTransitioning = false;
        this.audio.play().catch(() => {});
        this.notify();
        return;
      } else {
        this.currentRepeatCount = 0;
      }
    }

    if (this.playSurahMode) {
      if (this.currentAyah < this.surahTotalAyahs) {
        this.triggerSeamlessSwap();
        return;
      } else if (this.currentSurah < 114) {
        // Automatically continue to next Surah!
        const nextSurah = this.currentSurah + 1;
        const meta = SURAHS_LIST.find(s => s.number === nextSurah);
        const total = meta ? meta.numberOfAyahs : 7;
        this.playFullSurah(nextSurah, 1, total);
        return;
      } else {
        this.playSurahMode = false;
        this.isTransitioning = false;
      }
    }

    this.notify();
  }

  /**
   * Fetch full continuous Surah stream with exact verse timestamps from Quran.com API
   */
  async fetchContinuousSurahData(quranComId: number, surahNumber: number): Promise<ChapterAudioData | null> {
    const cacheKey = `${quranComId}_${surahNumber}`;
    if (this.chapterCache.has(cacheKey)) {
      return this.chapterCache.get(cacheKey)!;
    }

    try {
      const response = await fetch(
        `https://api.quran.com/api/v4/chapter_recitations/${quranComId}/${surahNumber}?segments=true`
      );
      if (!response.ok) return null;

      const data = await response.json();
      const audioFile = data?.audio_file;
      if (!audioFile || !audioFile.audio_url || !audioFile.timestamps) return null;

      const timestamps: ChapterVerseTiming[] = audioFile.timestamps.map((ts: any) => {
        const parts = String(ts.verse_key).split(':');
        const verseNumber = parseInt(parts[1], 10) || 1;
        return {
          verseNumber,
          timestampFromMs: ts.timestamp_from,
          timestampToMs: ts.timestamp_to,
          segments: ts.segments
        };
      });

      const result: ChapterAudioData = {
        audioUrl: audioFile.audio_url,
        timestamps
      };

      this.chapterCache.set(cacheKey, result);
      return result;
    } catch {
      return null;
    }
  }

  /**
   * Start seamless Full Surah playback (Zero Silence between Verses)
   */
  async playFullSurah(surahNumber: number, startAyah: number = 1, totalAyahs: number = 7) {
    this.playSurahMode = true;
    this.currentSurah = surahNumber;
    this.currentAyah = startAyah;
    this.surahTotalAyahs = totalAyahs;
    this.currentRepeatCount = 0;
    this.isTransitioning = false;
    this.isLoadingAudio = true;
    this.notify();

    const reciter = TRUSTED_RECITERS.find(r => r.id === this.reciterId) || TRUSTED_RECITERS[0];

    // Priority 1: Check continuous single-stream audio
    if (reciter.quranComId) {
      const continuousData = await this.fetchContinuousSurahData(reciter.quranComId, surahNumber);
      if (continuousData && this.playSurahMode) {
        this.isContinuousSurahStream = true;
        this.surahVerseTimings = continuousData.timestamps;

        const el = this.audio;
        el.src = continuousData.audioUrl;
        el.playbackRate = this.playbackSpeed;
        el.load();

        if (startAyah > 1) {
          const targetTiming = continuousData.timestamps.find(t => t.verseNumber === startAyah);
          if (targetTiming) {
            el.currentTime = targetTiming.timestampFromMs / 1000;
          }
        }

        el.play().catch(e => console.warn('Continuous Surah play prevented', e));
        this.isLoadingAudio = false;
        this.notify();
        return;
      }
    }

    // Priority 2: Smart Silence-Trimmed Dual-Audio Engine
    this.isContinuousSurahStream = false;
    this.surahVerseTimings = [];
    this.loadAyah(surahNumber, startAyah, undefined, true);
  }

  /**
   * Play single Ayah only (with optional repeats)
   */
  playSingleAyah(surahNumber: number, ayahNumber: number, totalWords = 0) {
    this.playSurahMode = false;
    this.isContinuousSurahStream = false;
    this.surahVerseTimings = [];
    this.isTransitioning = false;
    this.loadAyah(surahNumber, ayahNumber, undefined, true, totalWords);
  }

  /**
   * Jump directly to an Ayah inside the active playback
   */
  seekToAyah(ayahNumber: number) {
    if (this.isContinuousSurahStream && this.surahVerseTimings.length > 0) {
      const targetTiming = this.surahVerseTimings.find(t => t.verseNumber === ayahNumber);
      if (targetTiming) {
        this.audio.currentTime = targetTiming.timestampFromMs / 1000;
        this.currentAyah = ayahNumber;
        this.notify();
        return;
      }
    }

    this.loadAyah(this.currentSurah, ayahNumber, undefined, true);
  }

  subscribe(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach(cb => cb(state));
  }

  getState(): AudioPlaybackState {
    const currentAudio = this.audio;
    return {
      isPlaying: !currentAudio.paused && !currentAudio.ended && currentAudio.currentTime > 0,
      currentTime: currentAudio.currentTime || 0,
      duration: currentAudio.duration || 0,
      surahNumber: this.currentSurah,
      ayahNumber: this.currentAyah,
      reciterId: this.reciterId,
      playbackSpeed: this.playbackSpeed,
      repeatMode: this.repeatMode,
      currentRepeatCount: this.currentRepeatCount,
      activeWordIndex: this.activeWordIndex,
      playSurahMode: this.playSurahMode,
      isContinuousSurahStream: this.isContinuousSurahStream,
      isLoadingAudio: this.isLoadingAudio
    };
  }

  setPlaySurahMode(enabled: boolean, totalAyahs?: number) {
    this.playSurahMode = enabled;
    if (totalAyahs) {
      this.surahTotalAyahs = totalAyahs;
    }
    if (enabled) {
      this.preloadNextAyah();
    } else {
      this.preloadedNextUrl = '';
      this.nextBoundaries = null;
    }
    this.notify();
  }

  setReciter(reciterId: string) {
    if (this.reciterId !== reciterId) {
      this.reciterId = reciterId;
      this.preloadedNextUrl = '';
      this.nextBoundaries = null;
      this.currentBoundaries = null;
      const wasPlaying = !this.audio.paused;

      if (this.playSurahMode) {
        this.playFullSurah(this.currentSurah, this.currentAyah, this.surahTotalAyahs);
      } else {
        this.loadAyah(this.currentSurah, this.currentAyah, this.wordTimings, wasPlaying);
      }
    }
  }

  setSpeed(speed: number) {
    this.playbackSpeed = speed;
    this.audioA.playbackRate = speed;
    this.audioB.playbackRate = speed;
    this.notify();
  }

  setRepeatMode(mode: 'none' | 'single' | 'range' | 'three_times') {
    this.repeatMode = mode;
    this.currentRepeatCount = 0;
    this.notify();
  }

  loadAyah(surah: number, ayah: number, timings?: { wordIndex: number; startMs: number; endMs: number }[], autoPlay = false, totalWords = 0) {
    this.currentSurah = surah;
    this.currentAyah = ayah;
    this.wordTimings = timings || [];
    this.activeWordIndex = -1;
    this.currentRepeatCount = 0;
    this.isTransitioning = false;
    this.currentAyahTotalWords = totalWords || 0;

    const url = getReciterAudioUrl(this.reciterId, surah, ayah);
    const active = this.audio;
    active.src = url;
    active.playbackRate = this.playbackSpeed;
    active.load();

    // Fetch boundaries to skip initial dead air and trim trailing silence
    boundaryDetector.getBoundaries(url).then((bounds) => {
      if (bounds && this.currentSurah === surah && this.currentAyah === ayah) {
        this.currentBoundaries = bounds;
        if (autoPlay && bounds.startSec > 0.05 && active.currentTime < bounds.startSec) {
          try {
            active.currentTime = bounds.startSec;
          } catch {}
        }
      }
    });

    if (autoPlay) {
      this.play();
    } else {
      this.notify();
    }

    this.preloadNextAyah();
  }

  play() {
    this.audio.play().catch(e => console.warn('Audio play prevented', e));
  }

  pause() {
    this.audioA.pause();
    this.audioB.pause();
  }

  togglePlay() {
    if (this.audio.paused) {
      this.play();
    } else {
      this.pause();
    }
  }

  seek(seconds: number) {
    this.audio.currentTime = Math.max(0, Math.min(seconds, this.audio.duration || 0));
    this.notify();
  }

  skip(deltaSeconds: number) {
    this.seek(this.audio.currentTime + deltaSeconds);
  }
}

export const audioPlayerService = new AudioPlayerService();
