/**
 * Audio Engine Service
 * Manages Web Audio API playback, volume, and audio state
 */

import { getBlobUrl } from './dexieService';

export class AudioEngine {
  private audio: HTMLAudioElement;
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private analyserFftSize = 2048;
  private emaBands: [number, number, number, number] = [0, 0, 0, 0];
  private emaAlpha = 0.3; // smoothing factor
  
  private onTimeUpdateCallback?: (time: number) => void;
  private onEndedCallback?: () => void;
  private onLoadedCallback?: (duration: number) => void;
  private onErrorCallback?: (error: Error) => void;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    
    // Set up event listeners
    this.audio.addEventListener('timeupdate', () => {
      this.onTimeUpdateCallback?.(this.audio.currentTime);
    });
    
    this.audio.addEventListener('ended', () => {
      this.onEndedCallback?.();
    });
    
    this.audio.addEventListener('loadedmetadata', () => {
      this.onLoadedCallback?.(this.audio.duration);
    });
    
    this.audio.addEventListener('error', () => {
      this.onErrorCallback?.(new Error('Audio playback error'));
    });
  }

  /**
   * Initialize Web Audio API context
   */
  private initAudioContext() {
    if (this.audioContext) return;
    
    this.audioContext = new AudioContext();
    this.gainNode = this.audioContext.createGain();
    this.sourceNode = this.audioContext.createMediaElementSource(this.audio);
    this.analyserNode = this.audioContext.createAnalyser();
    this.analyserNode.fftSize = this.analyserFftSize;
    
    this.sourceNode.connect(this.gainNode);
    this.gainNode.connect(this.analyserNode);
    this.analyserNode.connect(this.audioContext.destination);
  }

  /**
   * Load a song by blob key
   */
  async loadSong(blobKey: string): Promise<void> {
    const url = await getBlobUrl(blobKey);
    if (!url) {
      throw new Error('Failed to load audio blob');
    }
    
    // Initialize audio context on first interaction
    if (!this.audioContext) {
      this.initAudioContext();
    }
    
    // Resume context if suspended (browser autoplay policy)
    if (this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }
    
    this.audio.src = url;
    await this.audio.load();
  }

  /**
   * Play audio
   */
  async play(): Promise<void> {
    try {
      await this.audio.play();
    } catch (err) {
      console.error('Playback failed:', err);
      throw err;
    }
  }

  /**
   * Pause audio
   */
  pause(): void {
    this.audio.pause();
  }

  /**
   * Seek to position
   */
  seek(time: number): void {
    this.audio.currentTime = Math.max(0, Math.min(time, this.audio.duration || 0));
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.audio.volume = clampedVolume;
    
    if (this.gainNode) {
      this.gainNode.gain.value = clampedVolume;
    }
  }

  /**
   * Get current volume
   */
  getVolume(): number {
    return this.audio.volume;
  }

  /**
   * Mute/unmute
   */
  setMuted(muted: boolean): void {
    this.audio.muted = muted;
  }

  /**
   * Check if muted
   */
  isMuted(): boolean {
    return this.audio.muted;
  }

  /**
   * Get current time
   */
  getCurrentTime(): number {
    return this.audio.currentTime;
  }

  /**
   * Get duration
   */
  getDuration(): number {
    return this.audio.duration || 0;
  }

  /**
   * Check if playing
   */
  isPlaying(): boolean {
    return !this.audio.paused && !this.audio.ended;
  }

  /**
   * Event callbacks
   */
  onTimeUpdate(callback: (time: number) => void): void {
    this.onTimeUpdateCallback = callback;
  }

  onEnded(callback: () => void): void {
    this.onEndedCallback = callback;
  }

  onLoaded(callback: (duration: number) => void): void {
    this.onLoadedCallback = callback;
  }

  onError(callback: (error: Error) => void): void {
    this.onErrorCallback = callback;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.audio.pause();
    this.audio.src = '';
    this.audioContext?.close();
  }

  /**
   * Smoothly fade gain to a target value over durationMs
   */
  async fadeTo(targetVolume: number, durationMs: number): Promise<void> {
    if (!this.gainNode || !this.audioContext) return;
    const now = this.audioContext.currentTime;
    const durationSec = Math.max(0.01, durationMs / 1000);
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, targetVolume)), now + durationSec);
    await new Promise((r) => setTimeout(r, durationMs));
  }

  /**
   * Get 4-band analyser values [bass, lowMid, highMid, treble] with EMA smoothing
   */
  getAnalyserBands(): [number, number, number, number] {
    if (!this.analyserNode) return this.emaBands;
    const freqData = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(freqData);

    const len = freqData.length;
    // Bands indices roughly: 0-1/8, 1/8-1/4, 1/4-1/2, 1/2-1
    const i1 = Math.floor(len * 0.125);
    const i2 = Math.floor(len * 0.25);
    const i3 = Math.floor(len * 0.5);

    function avg(arr: Uint8Array, start: number, end: number): number {
      let sum = 0;
      const s = Math.max(0, start);
      const e = Math.min(arr.length, end);
      const count = Math.max(1, e - s);
      for (let i = s; i < e; i++) sum += arr[i];
      return sum / count / 255; // normalize 0..1
    }

    const bands: [number, number, number, number] = [
      avg(freqData, 0, i1),
      avg(freqData, i1, i2),
      avg(freqData, i2, i3),
      avg(freqData, i3, len),
    ];

    // EMA smoothing
    this.emaBands = this.emaBands.map((prev, idx) => prev * (1 - this.emaAlpha) + bands[idx] * this.emaAlpha) as [number, number, number, number];
    return this.emaBands;
  }
}

// Singleton instance
export const audioEngine = new AudioEngine();
