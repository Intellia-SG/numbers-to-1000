// src/components/simulations/StationShelfRegister.jsx
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, playWrongSound, narrate } from '../../utils/audio.js';

const SHELF_TASKS = [
  {
    id: 1,
    H: 3,
    T: 0,
    O: 7,
    selectPrompt: 'Tap the shelf group that has ZERO (0) sticker sheets!',
    targetGroup: 'T',
    tip: 'There are 0 sheets of 10! Put 0 in the Tens dial so 307 does not turn into 37.',
  },
  {
    id: 2,
    H: 2,
    T: 5,
    O: 4,
    selectPrompt: 'Tap the shelf group that equals 50 stickers!',
    targetGroup: 'T',
    tip: '5 sheets of 10 stickers equal 50!',
  },
  {
    id: 3,
    H: 6,
    T: 4,
    O: 0,
    selectPrompt: 'Tap the shelf group worth 600 stickers!',
    targetGroup: 'H',
    tip: '6 boxes of 100 equal 600 — and 0 goes in the Ones place for 640!',
  },
  {
    id: 4,
    H: 8,
    T: 0,
    O: 5,
    selectPrompt: 'Tap the shelf group worth 5 single stickers!',
    targetGroup: 'O',
    tip: '5 single star stickers = 5 Ones. Total on shelf = 805!',
  },
];

export function StationShelfRegister({ onComplete, audioEnabled = true }) {
  const [round, setRound] = useState(0);
  const [pickedGroup, setPickedGroup] = useState(null);
  const [dials, setDials] = useState({ H: 0, T: 0, O: 0 });
  const [feedback, setFeedback] = useState(null);
  const [stationDone, setStationDone] = useState(false);

  const task = SHELF_TASKS[round];
  const actualValue = task.H * 100 + task.T * 10 + task.O;
  const dialValue = dials.H * 100 + dials.T * 10 + dials.O;

  const handlePickShelfGroup = (groupKey) => {
    if (stationDone) return;
    playClickSound();
    setPickedGroup(groupKey);
    if (groupKey === task.targetGroup) {
      setFeedback({ status: 'correct', msg: 'Nice eye! You picked the right shelf group. Now set the register dials!' });
    } else {
      playWrongSound();
      setFeedback({ status: 'wrong', msg: 'Not that shelf! Count the 100-boxes, 10-sheets, and single stars carefully.' });
    }
  };

  const stepDial = (col, delta) => {
    if (stationDone) return;
    playClickSound();
    setFeedback(null);
    setDials((prev) => ({
      ...prev,
      [col]: (prev[col] + delta + 10) % 10,
    }));
  };

  const handleLockRegister = () => {
    playClickSound();
    if (pickedGroup !== task.targetGroup) {
      playWrongSound();
      setFeedback({ status: 'wrong', msg: `First tap the shelf group to answer Step 1: "${task.selectPrompt}"` });
      return;
    }
    if (dials.H === task.H && dials.T === task.T && dials.O === task.O) {
      playCorrectChime();
      if (round + 1 >= SHELF_TASKS.length) {
        setFeedback({ status: 'correct', msg: `All 4 craft shelves counted! ${task.tip}` });
        setStationDone(true);
        if (audioEnabled) {
          narrate('Awesome! You read every shelf and used zero placeholders like a pro!', true);
        }
      } else {
        setFeedback({ status: 'correct', msg: `Shelf ${round + 1} recorded: ${actualValue}! ${task.tip}` });
        if (audioEnabled) {
          narrate(`Correct! ${actualValue} stickers recorded on the register!`, true);
        }
        setTimeout(() => {
          setRound((r) => r + 1);
          setPickedGroup(null);
          setDials({ H: 0, T: 0, O: 0 });
          setFeedback(null);
        }, 1350);
      }
    } else {
      playWrongSound();
      if (dials.H === task.H && dials.O === task.O && task.T === 0 && dials.T !== 0) {
        setFeedback({ status: 'wrong', msg: 'Look at the middle shelf — there are 0 sheets of 10! Set Tens to 0.' });
      } else {
        setFeedback({ status: 'wrong', msg: `Your register says ${dialValue}, but the shelf has ${task.H} Hundreds, ${task.T} Tens, and ${task.O} Ones.` });
      }
    }
  };

  const groups = [
    {
      key: 'H',
      label: 'Boxes of 100',
      count: task.H,
      img: '/assets/images/sim/sticker_box_100.jpg',
      accent: 'border-sky-400/60 bg-sky-950/35 text-sky-300',
    },
    {
      key: 'T',
      label: 'Sheets of 10',
      count: task.T,
      img: '/assets/images/sim/sticker_sheet_10.jpg',
      accent: 'border-orange-400/60 bg-orange-950/35 text-orange-300',
    },
    {
      key: 'O',
      label: 'Single Stars',
      count: task.O,
      img: '/assets/images/sim/sticker_1.jpg',
      accent: 'border-emerald-400/60 bg-emerald-950/35 text-emerald-300',
    },
  ];

  const dialCols = [
    { key: 'H', label: 'Hundreds', bg: 'bg-sky-950/50 border-sky-400', text: 'text-sky-300' },
    { key: 'T', label: 'Tens', bg: 'bg-orange-950/50 border-orange-400', text: 'text-orange-300' },
    { key: 'O', label: 'Ones', bg: 'bg-emerald-950/50 border-emerald-400', text: 'text-emerald-300' },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* 1. Step 1 Prompt Banner */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-2.5 shadow-md shrink-0 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-black text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full">
              Shelf {round + 1} / {SHELF_TASKS.length}
            </span>
            <span className="text-xs font-extrabold text-cyan-300">Maple Street Sticker Shop</span>
          </div>
          <p className="text-xs sm:text-sm font-black text-white mt-0.5">
            Step 1: {task.selectPrompt}
          </p>
        </div>
        <div className={`px-2.5 py-1 rounded-xl border text-xs font-black shrink-0 ${
          pickedGroup === task.targetGroup
            ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
            : 'bg-white/5 border-white/15 text-slate-300'
        }`}>
          {pickedGroup === task.targetGroup ? '✓ Found!' : 'Tap a shelf'}
        </div>
      </div>

      {/* 2. Shop Shelf Visual (Clickable Item Groups) */}
      <div className="grid grid-cols-3 gap-2.5 flex-1 min-h-0">
        {groups.map((g) => {
          const isPicked = pickedGroup === g.key;
          const isTarget = g.key === task.targetGroup;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => handlePickShelfGroup(g.key)}
              className={`rounded-2xl border-2 p-2 flex flex-col justify-between items-center transition cursor-pointer overflow-hidden ${g.accent} ${
                isPicked
                  ? isTarget
                    ? 'ring-2 ring-emerald-400 border-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.4)]'
                    : 'ring-2 ring-rose-400 border-rose-400'
                  : 'hover:scale-[1.02] hover:border-amber-300'
              }`}
            >
              <div className="w-full flex items-center justify-between text-[11px] font-black">
                <span>{g.label}</span>
                <span className="bg-black/40 text-white px-2 py-0.5 rounded-full font-mono">
                  {g.count}
                </span>
              </div>

              {/* Shelf wooden display */}
              <div className="w-full flex-1 min-h-[72px] bg-[#160b36] border-b-4 border-amber-700/80 rounded-xl p-1.5 my-1 flex flex-wrap items-center justify-center gap-1 overflow-hidden">
                {g.count === 0 ? (
                  <div className="text-center opacity-75">
                    <span className="text-xl block">🫙</span>
                    <span className="text-[10px] font-black text-slate-300 uppercase">Empty Shelf (0)</span>
                  </div>
                ) : (
                  Array.from({ length: g.count }).map((_, i) => (
                    <img
                      key={i}
                      src={g.img}
                      alt={g.label}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover border border-white/15 shadow-sm"
                    />
                  ))
                )}
              </div>

              <span className="text-[10px] font-bold text-slate-200">
                {isPicked && isTarget ? '✓ Selected!' : 'Tap to select'}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Step 2: Cash Register Place Value Dials */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-2.5 shadow-md shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-amber-300">Step 2: Set Place Value Dials →</span>
            <div className="flex items-center gap-1.5">
              {dialCols.map((c) => (
                <div
                  key={c.key}
                  className={`${c.bg} border rounded-xl px-2 py-1 flex items-center gap-1.5`}
                >
                  <span className={`text-[10px] font-black uppercase ${c.text}`}>{c.key}</span>
                  <button
                    type="button"
                    onClick={() => stepDial(c.key, -1)}
                    className="w-5 h-5 rounded bg-black/40 hover:bg-black/60 text-xs font-black cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-display font-black text-lg text-white w-4 text-center">
                    {dials[c.key]}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepDial(c.key, 1)}
                    className="w-5 h-5 rounded bg-black/40 hover:bg-black/60 text-xs font-black cursor-pointer"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-[#0b041c] border border-white/15 rounded-xl px-2.5 py-1 font-mono text-xs font-black">
              <span className="text-sky-300">{dials.H * 100}</span>+
              <span className="text-orange-300">{dials.T * 10}</span>+
              <span className="text-emerald-300">{dials.O}</span>=
              <span className="text-amber-300 text-sm ml-1">{dialValue}</span>
            </div>

            {!stationDone ? (
              <button
                type="button"
                onClick={handleLockRegister}
                className="btn-gold text-xs py-1.5 px-4 rounded-full cursor-pointer"
              >
                Check Total ✓
              </button>
            ) : (
              <button
                type="button"
                onClick={onComplete}
                className="btn-gold text-xs py-1.5 px-5 rounded-full shadow-[0_0_16px_rgba(250,204,21,0.6)] cursor-pointer"
              >
                Complete Station B ✓
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div
            className={`text-xs font-extrabold px-3 py-1 rounded-lg border ${
              feedback.status === 'correct'
                ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-300'
                : 'bg-rose-950/80 border-rose-400/50 text-rose-300'
            }`}
          >
            {feedback.msg}
          </div>
        )}
      </div>
    </div>
  );
}

export default StationShelfRegister;
