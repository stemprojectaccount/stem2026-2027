// Global audio coordinator ensuring only one audio/TTS source plays at a time
// across LessonReader, VoiceControl, QuizArena, PodcastContext, Dictionary, and ConversationBoard.

export type StopAudioFn = () => void;

let activeChannel: string | null = null;
let activeStopFn: StopAudioFn | null = null;
let audioGeneration = 0;
let isStopping = false;

export function getActiveAudioChannel(): string | null {
  return activeChannel;
}

export function getAudioGeneration(): number {
  return audioGeneration;
}

/**
 * Claim exclusive playback for `channel`, cleanly stopping any previous channel first.
 * Returns a monotonic generation token tied to this claim.
 */
export function claimAudioChannel(channel: string, stopFn: StopAudioFn): number {
  if (!isStopping) {
    isStopping = true;
    try {
      const prevStop = activeStopFn;
      const prevChannel = activeChannel;
      activeChannel = null;
      activeStopFn = null;
      if (prevStop && prevChannel !== channel) {
        try {
          prevStop();
        } catch {
          // ignore cleanup failures from outgoing channel
        }
      } else if (prevStop && prevChannel === channel) {
        try {
          prevStop();
        } catch {
          // ignore cleanup failures from previous invocation in same channel
        }
      }
    } finally {
      isStopping = false;
    }
  }
  audioGeneration += 1;
  activeChannel = channel;
  activeStopFn = stopFn;
  return audioGeneration;
}

/**
 * Release playback ownership if `channel` (and optional `generation`) is still the active owner.
 */
export function releaseAudioChannel(channel: string, generation?: number): void {
  if (activeChannel !== channel) return;
  if (generation !== undefined && generation !== audioGeneration) return;
  activeChannel = null;
  activeStopFn = null;
}

/**
 * Immediately stop whichever audio/TTS channel is currently active, plus Web Speech synthesis.
 */
export function stopAllAudio(): void {
  if (isStopping) return;
  isStopping = true;
  audioGeneration += 1;
  const stopFn = activeStopFn;
  activeChannel = null;
  activeStopFn = null;
  try {
    if (stopFn) {
      try {
        stopFn();
      } catch {
        // ignore channel stop errors
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  } finally {
    isStopping = false;
  }
}

let audioUnlocked = false;

/**
 * Best-effort synchronous unlock of Web Audio & SpeechSynthesis inside a user gesture handler
 * (helps iOS Safari / Android WebView avoid silent-unlock failures).
 */
export function unlockAudioOnUserGesture(): void {
  if (typeof window === "undefined") return;
  if (!audioUnlocked) {
    audioUnlocked = true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === "suspended") {
          void ctx.resume().catch(() => {});
        }
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        window.setTimeout(() => {
          void ctx.close().catch(() => {});
        }, 250);
      }
    } catch {
      // ignore Web Audio unlock failures
    }
  }
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    }
  } catch {
    // ignore
  }
}
