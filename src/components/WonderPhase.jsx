// src/components/WonderPhase.jsx
import React, { useState, useEffect, useRef } from 'react';
import { FloatingSymbols } from './shared/FloatingSymbols.jsx';
import { narrate, stopNarration, playClickSound } from '../utils/audio.js';
import { wonderNarration } from '../utils/narration.js';

export default function WonderPhase({ onComplete, audioEnabled = true }) {
  const [counter, setCounter] = useState(0);
  const [reactionPick, setReactionPick] = useState(null);
  const narrationRef = useRef(null);

  useEffect(() => {
    let c = 0;
    const iv = setInterval(() => {
      c += 50;
      setCounter(Math.min(c, 1000));
      if (c >= 1000) clearInterval(iv);
    }, 45);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (audioEnabled) {
      narrationRef.current = narrate(wonderNarration(), true);
    }
    return () => {
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [audioEnabled]);

  const handleNext = () => {
    playClickSound();
    narrationRef.current?.cancel();
    stopNarration();
    onComplete();
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-5 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-16px)] overflow-y-auto overflow-x-hidden justify-between">
        <div className="phase-band phase-band--wonder w-24 h-1.5 bg-purple-400 rounded-full mb-1 shadow-[0_0_16px_rgba(192,132,252,0.8)] shrink-0" />

        <div className="flex items-center gap-2 mb-1 shrink-0">
          <span className="text-xl sm:text-2xl">🔍</span>
          <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder & Curiosity
          </span>
        </div>

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-purple-100 mb-2 max-w-2xl shrink-0">
          Can You Count All the Way to 1,000?
        </h2>

        {/* Feature Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-3 sm:p-4 mb-2.5 flex flex-col items-center shadow-xl shrink-0">
          <div className="font-display font-black text-4xl sm:text-5xl text-amber-300 drop-shadow-[0_0_16px_rgba(250,204,21,0.55)] mb-1">
            {counter.toLocaleString()} ⭐
          </div>

          <div className="grid grid-cols-10 gap-1 my-1.5 max-w-xs">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="text-xs sm:text-sm opacity-90">
                {i % 2 === 0 ? '⭐' : '🌟'}
              </span>
            ))}
          </div>

          <div className="text-amber-300 font-mono font-black text-xs sm:text-sm mb-1.5">
            10 big boxes of 100 = 1,000 stars or beads!
          </div>

          <p className="text-slate-200 text-xs sm:text-sm max-w-xl leading-relaxed font-semibold">
            Counting 1,000 items one by one takes forever! Luckily, Grandpa Ben knows a clever trick using{' '}
            <strong className="text-sky-300">Hundreds</strong>,{' '}
            <strong className="text-orange-300">Tens</strong>, and{' '}
            <strong className="text-emerald-300">Ones</strong>.
          </p>

          {/* Emoji reaction buttons */}
          <div className="flex gap-2.5 justify-center mt-2.5">
            {[
              { emoji: '🤔', label: 'I Wonder!' },
              { emoji: '💡', label: 'I Know a Trick!' },
              { emoji: '😮', label: '1,000 is Huge!' },
            ].map((r) => (
              <button
                key={r.emoji}
                onClick={() => {
                  playClickSound();
                  setReactionPick(r.emoji);
                }}
                className={`px-3 py-1.5 rounded-xl border transition cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                  reactionPick === r.emoji
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200 scale-105'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="text-base">{r.emoji}</span>
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-2 mb-3 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🤖
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            "Instead of counting 1 by 1, let's group into 100s, 10s, and 1s with Oliver and Asha!"
          </p>
        </div>

        <button
          onClick={handleNext}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Explore the 3-Part Story</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
