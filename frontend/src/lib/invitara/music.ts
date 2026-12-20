export interface MusicTrack {
  id: string;
  title: string;
  mood: string;
  bpm: number;
  notes: number[];
  waveform: 'sine' | 'triangle';
}

export const MUSIC_LIBRARY: MusicTrack[] = [
  {
    id: 'harp-prelude',
    title: 'Ivory Harp Prelude',
    mood: 'Wedding & Romantic',
    bpm: 76,
    notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66],
    waveform: 'sine',
  },
  {
    id: 'champagne-waltz',
    title: 'Champagne Strings Waltz',
    mood: 'Gala & Reception',
    bpm: 92,
    notes: [293.66, 369.99, 440.0, 587.33, 554.37, 440.0, 369.99, 329.63],
    waveform: 'triangle',
  },
  {
    id: 'kandyan-flute',
    title: 'Lotus Temple Breeze',
    mood: 'Traditional & Cultural',
    bpm: 72,
    notes: [220.0, 293.66, 329.63, 440.0, 392.0, 329.63, 293.66, 246.94],
    waveform: 'sine',
  },
  {
    id: 'confetti-chimes',
    title: 'Celebration Chimes',
    mood: 'Birthdays & Parties',
    bpm: 112,
    notes: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 523.25],
    waveform: 'triangle',
  },
  {
    id: 'winter-noel',
    title: 'Winter Snowbox',
    mood: 'Holiday & Festive',
    bpm: 84,
    notes: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0],
    waveform: 'sine',
  },
  {
    id: 'executive-pulse',
    title: 'Summit Horizon',
    mood: 'Corporate & Keynote',
    bpm: 98,
    notes: [246.94, 329.63, 369.99, 493.88, 440.0, 369.99, 329.63, 293.66],
    waveform: 'triangle',
  },
];

class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private currentId: string | null = null;
  private step = 0;

  getPlayingId(): string | null {
    return this.currentId;
  }

  play(trackId: string, onStop?: () => void) {
    const track = MUSIC_LIBRARY.find((t) => t.id === trackId);
    if (!track || typeof window === 'undefined') return;

    this.stop();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      onStop?.();
      return;
    }

    this.ctx = new AudioCtx();
    this.currentId = trackId;
    this.step = 0;

    const intervalMs = Math.round((60 / track.bpm) * 500);
    const playNote = () => {
      if (!this.ctx || this.currentId !== trackId) return;
      const freq = track.notes[this.step % track.notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = track.waveform;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, this.ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.85);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.9);
    };

    playNote();
    this.timer = window.setInterval(playNote, intervalMs);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.currentId = null;
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

export const musicPlayer = new AmbientMusicPlayer();

