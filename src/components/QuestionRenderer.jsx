// src/components/QuestionRenderer.jsx
import React, { useState, useEffect } from 'react';
import BaseTenDisplay from './BaseTenBlocks.jsx';
import { playClickSound } from '../utils/audio.js';

function PVDigit({ digit, column, size = 56 }) {
  const cols = {
    hundreds: { bg: '#4A90D9', border: '#2E6DB4', lbl: 'H' },
    tens: { bg: '#FF8A50', border: '#E65C00', lbl: 'T' },
    ones: { bg: '#4CAF50', border: '#388E3C', lbl: 'O' },
  };
  const c = cols[column] || cols.ones;
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[11px] font-black uppercase" style={{ color: c.bg }}>
        {c.lbl}
      </span>
      <div
        className="rounded-xl font-display font-black flex items-center justify-center border-2 text-white shadow-md"
        style={{
          width: size,
          height: size,
          backgroundColor: c.bg,
          borderColor: c.border,
          fontSize: size * 0.52,
        }}
      >
        {digit}
      </div>
    </div>
  );
}

function QuestionVisual({ question: q }) {
  if (q.visual === 'blocks') {
    return <BaseTenDisplay hundreds={q.hundreds} tens={q.tens} ones={q.ones} />;
  }

  if (q.visual === 'chart') {
    return (
      <div className="flex gap-3 justify-center my-2">
        <PVDigit digit={q.hundreds} column="hundreds" size={54} />
        <PVDigit digit={q.tens} column="tens" size={54} />
        <PVDigit digit={q.ones} column="ones" size={54} />
      </div>
    );
  }

  if (q.visual === 'compare_pair') {
    return (
      <div className="flex gap-5 justify-center items-center my-2">
        <div className="font-display font-black text-3xl sm:text-4xl text-amber-300">{q.numA}</div>
        <div className="text-2xl font-black text-slate-400 px-3 py-1 rounded-xl border border-white/20 bg-white/5">?</div>
        <div className="font-display font-black text-3xl sm:text-4xl text-amber-300">{q.numB}</div>
      </div>
    );
  }

  if (q.visual === 'pattern_sequence') {
    return (
      <div className="flex gap-2 justify-center flex-wrap my-2">
        {q.sequence.map((v, i) => (
          <div
            key={i}
            className={`w-14 h-12 rounded-xl border-2 flex items-center justify-center font-display font-black text-base ${
              v === null
                ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                : 'border-white/20 bg-white/10 text-white'
            }`}
          >
            {v === null ? '?' : v}
          </div>
        ))}
      </div>
    );
  }

  if (q.visual === 'three_numbers') {
    return (
      <div className="flex gap-3 justify-center flex-wrap my-2">
        {q.nums.map((n, i) => (
          <div
            key={i}
            className="px-5 py-2 rounded-xl bg-white/10 border-2 border-white/20 font-display text-2xl font-black text-amber-300"
          >
            {n}
          </div>
        ))}
      </div>
    );
  }

  if (q.visual === 'word_problem') {
    return (
      <div className="w-full max-w-xl bg-indigo-950/50 border border-indigo-400/35 rounded-2xl p-3 text-left">
        <span className="text-[11px] text-indigo-300 font-black uppercase tracking-wider">
          📖 Bead Shop Story Problem
        </span>
        <p className="mt-1 text-slate-100 leading-relaxed font-bold text-sm sm:text-base">
          {q.questionText}
        </p>
      </div>
    );
  }

  return null;
}

export default function QuestionRenderer({
  question,
  selectedOption = null,
  onSelectOption,
  showHints = false,
  hintLevel = 0,
  onUseHint,
  disabled = false,
}) {
  const [hto, setHto] = useState({ H: 0, T: 0, O: 0 });

  useEffect(() => {
    setHto({ H: 0, T: 0, O: 0 });
  }, [question?.id]);

  if (!question) return null;

  const hasVisual =
    question.visual &&
    question.visual !== 'none' &&
    question.visual !== 'sentence';

  const stepHto = (col, delta) => {
    if (disabled) return;
    playClickSound();
    setHto((prev) => ({ ...prev, [col]: (prev[col] + delta + 10) % 10 }));
  };

  return (
    <div className="w-full flex flex-col items-center gap-2.5 sm:gap-3 max-w-3xl sm:max-w-4xl my-auto">
      {/* Concept Tag Pill */}
      <div className="inline-flex items-center gap-2 bg-[#2a1752] border border-purple-400/40 px-3.5 py-1 rounded-full text-purple-200 text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0">
        <span>🔢</span>
        <span>{question.category || 'Numbers to 1000'}</span>
      </div>

      {/* Main Question Text */}
      {question.visual !== 'word_problem' && (
        <h3 className="font-display font-black text-lg sm:text-xl md:text-2xl text-white text-center leading-snug max-w-3xl shrink-0 px-2">
          {question.questionText}
        </h3>
      )}

      {/* Visual Diagram */}
      {hasVisual && (
        <div className="w-full max-w-xl sm:max-w-2xl bg-[#120726]/90 border-2 border-purple-400/35 rounded-2xl sm:rounded-3xl p-2.5 sm:p-3 flex items-center justify-center shadow-2xl relative shrink-0">
          <QuestionVisual question={question} />
        </div>
      )}

      {/* Hint Banner */}
      {hintLevel > 0 && (
        <div className="w-full max-w-2xl bg-amber-950/70 border border-amber-400/60 rounded-xl p-2.5 sm:p-3 text-left fade-in-up shrink-0">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase mb-1">
            <span>💡</span>
            <span>Sparky's Clue #{hintLevel}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-100 font-extrabold leading-snug">
            {hintLevel === 1 ? question.hint1 : question.hint2}
          </p>
        </div>
      )}

      {/* HTO Decompose Dials OR Standard Options Grid */}
      {question.inputType === 'hto' ? (
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            {[
              { key: 'H', label: 'Hundreds', border: 'border-sky-400 bg-sky-950/50 text-sky-300' },
              { key: 'T', label: 'Tens', border: 'border-orange-400 bg-orange-950/50 text-orange-300' },
              { key: 'O', label: 'Ones', border: 'border-emerald-400 bg-emerald-950/50 text-emerald-300' },
            ].map((col) => (
              <div
                key={col.key}
                className={`${col.border} border-2 rounded-2xl px-4 py-2.5 flex flex-col items-center gap-1.5 min-w-[96px]`}
              >
                <span className="text-xs font-black uppercase">{col.label}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => stepHto(col.key, -1)}
                    className="w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white font-black cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-display font-black text-2xl sm:text-3xl text-white w-7 text-center">
                    {hto[col.key]}
                  </span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => stepHto(col.key, 1)}
                    className="w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white font-black cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              playClickSound();
              onSelectOption(`${hto.H},${hto.T},${hto.O}`);
            }}
            className="btn-gold text-sm sm:text-base font-black px-8 py-2.5 rounded-full cursor-pointer shadow-lg"
          >
            Check Answer ✓
          </button>
        </div>
      ) : (
        <div
          className={`grid gap-2.5 sm:gap-3 w-full max-w-2xl sm:max-w-3xl shrink-0 ${
            (question.options || []).length === 3 ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {(question.options || []).map((opt, idx) => {
            const isSelected = selectedOption !== null && String(selectedOption) === String(opt);
            return (
              <button
                key={idx}
                disabled={disabled}
                onClick={() => {
                  playClickSound();
                  onSelectOption(opt);
                }}
                className={`py-2.5 sm:py-3 px-4 sm:px-5 rounded-2xl border-2 font-display font-black text-sm sm:text-base flex items-center justify-between text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-[#351b68] text-white shadow-[0_0_18px_rgba(250,204,21,0.5)] scale-[1.02]'
                    : 'border-white/15 bg-[#170b33]/90 text-slate-100 hover:border-amber-400/50 hover:bg-[#201042]'
                } disabled:cursor-not-allowed`}
              >
                <span className="flex-1 font-bold">{opt}</span>
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center text-xs sm:text-sm text-slate-200 ml-2 shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Hint Trigger Button (for Guided mode) */}
      {showHints && hintLevel < 2 && (
        <button
          onClick={onUseHint}
          disabled={disabled}
          className="text-xs sm:text-sm text-amber-300 hover:text-amber-200 font-extrabold flex items-center gap-1.5 underline cursor-pointer mt-0.5 shrink-0"
        >
          <span>💡 Need a clue? ({2 - hintLevel} left)</span>
        </button>
      )}
    </div>
  );
}
