// ─────────────────────────────────────────────────────
// ElevenLabs Audio Engine & Sound Effects — Numbers to 1000
// Voice: Alice (Xb7hH8MSUJpSbSDYk0k2) · eleven_multilingual_v2
// ─────────────────────────────────────────────────────

import { audioMap } from './audioMap.js';

let currentQueue = null;
let currentAudio = null;
let playId = 0;
let isMuted = false;
const elevenLabsCache = new Map();

export function setMuted(muted) {
  isMuted = muted;
  if (muted) {
    playId++;
    currentQueue = null;
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
  }
}

export function getMuted() {
  return isMuted;
}

const ELEVENLABS_VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const ELEVENLABS_MODEL = 'eleven_multilingual_v2';

const getElevenLabsSettings = (style) => {
  switch (style) {
    case 'celebration':
      return { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true };
    case 'encouragement':
      return { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true };
    case 'question':
      return { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true };
    case 'emphasis':
      return { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true };
    case 'thinking':
      return { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true };
    default:
      return { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true };
  }
};

export async function getAudioUrl(text, style = 'statement') {
  if (audioMap[text]) return audioMap[text];

  const cacheKey = `${text}_${style}`;
  if (elevenLabsCache.has(cacheKey)) return elevenLabsCache.get(cacheKey);

  const fetchPromise = (async () => {
    try {
      let response = await fetch('/api/elevenlabs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceId: ELEVENLABS_VOICE_ID,
          voiceSettings: getElevenLabsSettings(style),
        }),
      });

      const isHtmlFallback = (response.headers.get('content-type') || '').includes('text/html');

      if ((!response.ok || isHtmlFallback) && import.meta.env.VITE_ELEVENLABS_API_KEY) {
        response = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'xi-api-key': import.meta.env.VITE_ELEVENLABS_API_KEY,
            },
            body: JSON.stringify({
              text,
              model_id: ELEVENLABS_MODEL,
              voice_settings: getElevenLabsSettings(style),
            }),
          }
        );
      }

      if (!response.ok || isHtmlFallback) return null;
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  })();

  elevenLabsCache.set(cacheKey, fetchPromise);
  fetchPromise.catch(() => elevenLabsCache.delete(cacheKey));
  return fetchPromise;
}

export function speak(text, enabled = true, style = 'statement') {
  return new Promise(async (resolve) => {
    if (!enabled || isMuted || !text) { resolve(); return; }
    playId++;
    const thisId = playId;
    try {
      const url = await getAudioUrl(text, style);
      if (thisId !== playId || isMuted || !url) { resolve(); return; }
      if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
      currentAudio = new Audio(url);
      currentAudio.onended = () => resolve();
      currentAudio.onerror = () => resolve();
      await currentAudio.play().catch(() => resolve());
    } catch {
      resolve();
    }
  });
}

export function seg(text, style = 'statement', pause = 0) {
  return { text, style, pause };
}
export const say = (text, pause = 0) => seg(text, 'statement', pause);
export const ask = (text, pause = 0) => seg(text, 'question', pause);
export const cheer = (text, pause = 0) => seg(text, 'encouragement', pause);
export const emphasize = (text, pause = 0) => seg(text, 'emphasis', pause);
export const think = (text, pause = 0) => seg(text, 'thinking', pause);
export const celebrate = (text, pause = 0) => seg(text, 'celebration', pause);
export const instruct = (text, pause = 0) => seg(text, 'instruction', pause);
export const pause_seg = (ms = 0) => seg('', 'statement', ms);

export function preloadNarration(segments) {
  if (!Array.isArray(segments)) return;
  segments.forEach((s) => {
    if (s?.text && s.text.trim()) {
      getAudioUrl(s.text, s.style).catch(() => {});
    }
  });
}

export function narrate(input, enabled = true) {
  const segments = typeof input === 'string' ? [say(input)] : (Array.isArray(input) ? input : []);
  const queueId = Symbol('narration');
  currentQueue = queueId;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    if (currentQueue === queueId) currentQueue = null;
  };

  const promise = (async () => {
    if (!enabled || isMuted || !segments.length) return;
    for (let i = 0; i < segments.length; i++) {
      if (cancelled || isMuted || currentQueue !== queueId) return;
      const s = segments[i];
      if (i + 1 < segments.length && segments[i + 1]?.text) {
        getAudioUrl(segments[i + 1].text, segments[i + 1].style).catch(() => {});
      }
      if (s?.text && s.text.trim()) {
        await speak(s.text, enabled, s.style);
      }
      if (cancelled || isMuted || currentQueue !== queueId) return;
      if (s?.pause > 0 && !cancelled && currentQueue === queueId) {
        await new Promise((r) => setTimeout(r, s.pause));
      }
    }
  })();

  return { cancel, promise };
}

export function stopNarration() {
  playId++;
  currentQueue = null;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(frequency, duration = 200) {
  if (isMuted) return;
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
  } catch (_) {}
}

export const sounds = {
  correct: () => {
    playTone(523, 150);
    setTimeout(() => playTone(659, 150), 150);
    setTimeout(() => playTone(784, 200), 300);
  },
  wrong: () => playTone(220, 260),
  badge: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 180), i * 140)),
  click: () => playTone(440, 70),
  streak: () => {
    playTone(880, 100);
    setTimeout(() => playTone(1100, 150), 100);
  },
};

export const playClickSound = () => sounds.click();
export const playCorrectChime = () => sounds.correct();
export const playWrongSound = () => sounds.wrong();
