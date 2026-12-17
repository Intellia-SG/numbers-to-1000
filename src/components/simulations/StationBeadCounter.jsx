// src/components/simulations/StationBeadCounter.jsx
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, playWrongSound, narrate } from '../../utils/audio.js';

const ORDERS = [
  { id: '#101', customer: "Ms. Lin's Art Class", target: 243, words: 'two hundred and forty-three', icon: '🎨' },
  { id: '#102', customer: 'Sunny Bakery Labels', target: 406, words: 'four hundred and six', icon: '🥐' },
  { id: '#103', customer: 'Lantern Craft Fair', target: 530, words: 'five hundred and thirty', icon: '🏮' },
  { id: '#104', customer: 'Rainbow Bead Club', target: 718, words: 'seven hundred and eighteen', icon: '🌈' },
];

const ITEMS = [
  {
    key: 'H',
    unit: 100,
    title: 'Box of 100',
    sub: '+100 beads',
    img: '/assets/images/sim/crate_100.jpg',
    color: '#4A90D9',
    border: 'border-sky-400/60',
    bg: 'bg-sky-950/40',
  },
  {
    key: 'T',
    unit: 10,
    title: 'Bag of 10',
    sub: '+10 beads',
    img: '/assets/images/sim/pouch_10.jpg',
    color: '#FF8A50',
    border: 'border-orange-400/60',
    bg: 'bg-orange-950/40',
  },
  {
    key: 'O',
    unit: 1,
    title: 'Loose Bead',
    sub: '+1 bead',
    img: '/assets/images/sim/bead_1.jpg',
    color: '#4CAF50',
    border: 'border-emerald-400/60',
    bg: 'bg-emerald-950/40',
  },
];

export function StationBeadCounter({ onComplete, audioEnabled = true }) {
  const [round, setRound] = useState(0);
  const [counts, setCounts] = useState({ H: 0, T: 0, O: 0 });
  const [feedback, setFeedback] = useState(null);
  const [stationDone, setStationDone] = useState(false);

  const order = ORDERS[round];
  const needH = Math.floor(order.target / 100);
  const needT = Math.floor((order.target % 100) / 10);
  const needO = order.target % 10;
  const total = counts.H * 100 + counts.T * 10 + counts.O;

  const adjust = (key, delta) => {
    if (stationDone || feedback?.status === 'correct') return;
    playClickSound();
    setFeedback(null);
    setCounts((prev) => {
      const nextVal = prev[key] + delta;
      if (nextVal < 0) return prev;
      if (nextVal > 9) {
        setFeedback({
          status: 'hint',
          msg:
            key === 'O'
              ? '10 loose beads make 1 Bag of 10! Tap the Bag of 10 instead.'
              : key === 'T'
              ? '10 bags of 10 make 1 Box of 100! Tap the Box of 100 instead.'
              : 'Max 9 boxes per tray (up to 999)!',
        });
        return prev;
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const handleCheck = () => {
    playClickSound();
    if (total === order.target) {
      playCorrectChime();
      if (round + 1 >= ORDERS.length) {
        setFeedback({ status: 'correct', msg: `All 4 bead shop orders packed perfectly! (${order.target})` });
        setStationDone(true);
        if (audioEnabled) {
          narrate('Amazing job! You packed every single bead order using hundreds, tens, and ones!', true);
        }
      } else {
        setFeedback({ status: 'correct', msg: `Order ${order.id} packed! ${needH}00 + ${needT}0 + ${needO} = ${order.target}` });
        if (audioEnabled) {
          narrate(`Great packing! ${order.target} beads ready for ${order.customer}!`, true);
        }
        setTimeout(() => {
          setRound((r) => r + 1);
          setCounts({ H: 0, T: 0, O: 0 });
          setFeedback(null);
        }, 1200);
      }
    } else {
      playWrongSound();
      let msg = `You packed ${total} beads, but ${order.customer} needs ${order.target}.`;
      if (counts.H !== needH) msg = `Check the Boxes of 100! You packed ${counts.H}, need ${needH}.`;
      else if (counts.T !== needT) msg = `Check the Bags of 10! You packed ${counts.T}, need ${needT}.`;
      else if (counts.O !== needO) msg = `Check the Loose Beads! You packed ${counts.O}, need ${needO}.`;
      setFeedback({ status: 'wrong', msg });
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* 1. Customer Order Ticket */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-2.5 shadow-md shrink-0 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-2xl shrink-0">
            {order.icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-black text-cyan-300 bg-cyan-400/15 px-2 py-0.5 rounded-full">
                Order {order.id} ({round + 1}/{ORDERS.length})
              </span>
              <span className="text-xs font-extrabold text-slate-200 truncate">{order.customer}</span>
            </div>
            <p className="text-[11px] text-amber-200 font-bold truncate mt-0.5">
              "{order.words}" — Tap the real items below to pack this order!
            </p>
          </div>
        </div>

        <div className="text-right shrink-0 bg-[#0b041c] border border-amber-400/50 rounded-xl px-3.5 py-1">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Order Goal</span>
          <span className="font-display font-black text-2xl text-amber-300 leading-none">{order.target}</span>
        </div>
      </div>

      {/* 2. Clickable Real-World Bead Shop Shelf Items */}
      <div className="grid grid-cols-3 gap-2.5 flex-1 min-h-0">
        {ITEMS.map((item) => {
          const val = counts[item.key];
          return (
            <div
              key={item.key}
              className={`${item.bg} border-2 ${item.border} rounded-2xl p-2 flex flex-col items-center justify-between shadow-lg overflow-hidden`}
            >
              <div className="w-full flex items-center justify-between text-xs font-black">
                <span style={{ color: item.color }}>{item.title}</span>
                <span className="bg-black/40 px-2 py-0.5 rounded-full text-[11px] font-mono text-white">
                  {val} × {item.unit} = {val * item.unit}
                </span>
              </div>

              {/* High-quality clickable item image */}
              <button
                type="button"
                onClick={() => adjust(item.key, 1)}
                title={`Tap image to add ${item.sub}`}
                className="group relative w-full flex-1 min-h-[70px] max-h-[125px] rounded-xl overflow-hidden border border-white/15 bg-[#160b36] cursor-pointer my-1 transition hover:scale-[1.03] hover:border-amber-400/70"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-200"
                />
                <span className="absolute bottom-1 right-1 bg-black/70 text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-400/40">
                  Tap {item.sub}
                </span>
              </button>

              {/* Stepper controls + Packed Count */}
              <div className="flex items-center justify-between w-full gap-2">
                <button
                  type="button"
                  onClick={() => adjust(item.key, -1)}
                  disabled={val === 0 || stationDone}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 font-black text-base flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  −
                </button>
                <div className="text-center">
                  <span className="font-display font-black text-xl text-white">{val}</span>
                  <span className="text-[10px] text-slate-300 block leading-none">packed</span>
                </div>
                <button
                  type="button"
                  onClick={() => adjust(item.key, 1)}
                  disabled={val >= 9 || stationDone}
                  className="w-8 h-8 rounded-full bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/50 text-amber-300 font-black text-base flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Live Packing Tray Preview & Check Bar */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-2.5 shadow-md shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Mini visual tray */}
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto">
            <span className="text-xs font-extrabold text-slate-300 shrink-0">Packing Box:</span>
            <div className="flex items-center gap-1 flex-wrap">
              {total === 0 ? (
                <span className="text-xs text-slate-400 italic">Empty — tap items above to pack!</span>
              ) : (
                <>
                  {Array.from({ length: counts.H }).map((_, i) => (
                    <img
                      key={`h-${i}`}
                      src="/assets/images/sim/crate_100.jpg"
                      alt="100 crate"
                      onClick={() => adjust('H', -1)}
                      title="Click to remove 100"
                      className="w-6 h-6 rounded object-cover border border-sky-400/70 cursor-pointer hover:opacity-70"
                    />
                  ))}
                  {Array.from({ length: counts.T }).map((_, i) => (
                    <img
                      key={`t-${i}`}
                      src="/assets/images/sim/pouch_10.jpg"
                      alt="10 pouch"
                      onClick={() => adjust('T', -1)}
                      title="Click to remove 10"
                      className="w-6 h-6 rounded object-cover border border-orange-400/70 cursor-pointer hover:opacity-70"
                    />
                  ))}
                  {Array.from({ length: counts.O }).map((_, i) => (
                    <img
                      key={`o-${i}`}
                      src="/assets/images/sim/bead_1.jpg"
                      alt="1 bead"
                      onClick={() => adjust('O', -1)}
                      title="Click to remove 1"
                      className="w-5 h-5 rounded-full object-cover border border-emerald-400/70 cursor-pointer hover:opacity-70"
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Live equation + Check button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="bg-[#0b041c] border border-white/15 rounded-xl px-3 py-1 font-mono text-xs font-black">
              <span className="text-sky-300">{counts.H * 100}</span>
              <span className="text-slate-400"> + </span>
              <span className="text-orange-300">{counts.T * 10}</span>
              <span className="text-slate-400"> + </span>
              <span className="text-emerald-300">{counts.O}</span>
              <span className="text-slate-400"> = </span>
              <span className="text-amber-300 text-sm">{total}</span>
            </div>

            {!stationDone ? (
              <button
                type="button"
                onClick={handleCheck}
                disabled={total === 0}
                className="btn-gold text-xs py-1.5 px-4 rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Pack Order ✓
              </button>
            ) : (
              <button
                type="button"
                onClick={onComplete}
                className="btn-gold text-xs py-1.5 px-5 rounded-full shadow-[0_0_16px_rgba(250,204,21,0.6)] cursor-pointer"
              >
                Complete Station A ✓
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div
            className={`text-xs font-extrabold px-3 py-1 rounded-lg border ${
              feedback.status === 'correct'
                ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-300'
                : feedback.status === 'hint'
                ? 'bg-amber-950/80 border-amber-400/50 text-amber-200'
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

export default StationBeadCounter;
