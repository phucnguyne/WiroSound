import { Howl, Howler } from 'howler';

type ProgressCb = (pct: number, currentSec: number) => void;
type DurationCb = (durationSec: number) => void;
type EndCb = () => void;

class AudioService {
  private howl: Howl | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private progressCb: ProgressCb | null = null;
  private durationCb: DurationCb | null = null;
  private endCb: EndCb | null = null;

  /** Load and play a new track from scratch */
  play(url: string): void {
    this.destroy();

    this.howl = new Howl({
      src: [url],
      html5: true,          // stream instead of buffering whole file
      volume: Howler.volume(), // inherit current global volume
      onload: () => this.durationCb?.(this.howl?.duration() ?? 0),
      onplay: () => this.startTimer(),
      onpause: () => this.clearTimer(),
      onstop: () => this.clearTimer(),
      onend: () => {
        this.clearTimer();
        this.endCb?.();
      },
    });

    this.howl.play();
  }

  pause(): void  { this.howl?.pause(); }
  resume(): void { this.howl?.play(); }

  seek(pct: number): void {
    if (!this.howl) return;
    const dur = this.howl.duration();
    if (dur) this.howl.seek((pct / 100) * dur);
  }

  /** 0-100 → Howler global volume 0-1 */
  setVolume(pct: number): void {
    Howler.volume(Math.min(1, Math.max(0, pct / 100)));
    this.howl?.volume(Howler.volume());
  }

  onProgress(cb: ProgressCb): void { this.progressCb = cb; }
  onDuration(cb: DurationCb): void { this.durationCb = cb; }
  onEnd(cb: EndCb): void           { this.endCb = cb; }

  // ── private ────────────────────────────────────────────────
  private startTimer(): void {
    this.clearTimer();
    this.timer = setInterval(() => {
      if (!this.howl) return;
      const seek = this.howl.seek() as number;
      const dur  = this.howl.duration();
      if (dur > 0) this.progressCb?.((seek / dur) * 100, seek);
    }, 500);
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private destroy(): void {
    this.clearTimer();
    this.howl?.stop();
    this.howl?.unload();
    this.howl = null;
  }
}

// Singleton — one audio context for the whole app
export const audioService = new AudioService();
