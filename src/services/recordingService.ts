export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  durationSeconds: number;
  hasPermission: boolean;
  permissionError: string | null;
  audioBlob: Blob | null;
  audioUrl: string | null;
}

export type RecordingListener = (state: RecordingState) => void;

class RecordingService {
  liveAvailable = false;
  private generation = 0;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private timerInterval: any = null;
  private durationSeconds: number = 0;
  private isRecording: boolean = false;
  private isPaused: boolean = false;
  private audioBlob: Blob | null = null;
  private audioUrl: string | null = null;
  private permissionError: string | null = null;
  private listeners: Set<RecordingListener> = new Set();

  subscribe(listener: RecordingListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const s = this.getState();
    this.listeners.forEach((l) => l(s));
  }

  getState(): RecordingState {
    return {
      isRecording: this.isRecording,
      isPaused: this.isPaused,
      durationSeconds: this.durationSeconds,
      hasPermission: this.stream !== null,
      permissionError: this.permissionError,
      audioBlob: this.audioBlob,
      audioUrl: this.audioUrl,
    };
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  async startRecording(onSamples?: (block: Float32Array) => void): Promise<boolean> {
    this.clearRecording();
    const generation = this.generation;
    this.permissionError = null;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('المتصفح لا يدعم تسجيل الصوت المباشر.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (generation !== this.generation) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      this.stream = stream;
      // Setup Web Audio Analyser
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioContext = new AudioCtx({ sampleRate: 16000 });
        const source = this.audioContext.createMediaStreamSource(this.stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);
        const context = this.audioContext;
        if (onSamples && context.audioWorklet && context.sampleRate === 16000) {
          await context.resume();
          await context.audioWorklet.addModule('/jood-audio.js');
          if (generation !== this.generation) return false;
          const tap = new AudioWorkletNode(context, 'jood-audio');
          tap.port.onmessage = (e) => {
            if (generation === this.generation && this.isRecording) onSamples(e.data);
          };
          source.connect(tap).connect(context.destination);
          this.liveAvailable = true;
        }
      } catch (err) {
        console.warn('Web Audio API analyser not supported', err);
      }

      if (generation !== this.generation) return false;
      // Setup MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (e) => {
        if (generation === this.generation && e.data.size > 0) {
          this.audioChunks.push(e.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        if (generation !== this.generation) return;
        this.audioBlob = new Blob(this.audioChunks, { type: mimeType });
        this.audioUrl = URL.createObjectURL(this.audioBlob);
        this.notify();
      };

      this.mediaRecorder.start(200); // 200ms slices
      this.isRecording = true;
      this.isPaused = false;
      this.durationSeconds = 0;

      this.timerInterval = setInterval(() => {
        this.durationSeconds += 0.5;
        if (this.durationSeconds >= 360) this.stopRecording();
        this.notify();
      }, 500);

      this.notify();
      return true;
    } catch (err: any) {
      if (generation !== this.generation) return false;
      this.stopRecording();
      console.warn('Recording permission or device error:', err);
      this.permissionError = 'تعذر الوصول إلى الميكروفون. يُرجى التحقق من إذن الميكروفون في المتصفح.';
      this.isRecording = false;
      this.notify();
      return false;
    }
  }

  stopRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    this.isRecording = false;
    this.isPaused = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
      this.analyser = null;
    }
    this.notify();
  }

  clearRecording(): void {
    this.liveAvailable = false;
    this.generation++;
    this.stopRecording();
    this.mediaRecorder = null;
    this.audioChunks = [];
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
      this.audioUrl = null;
    }
    this.audioBlob = null;
    this.durationSeconds = 0;
    this.notify();
  }
}

export const recordingService = new RecordingService();
