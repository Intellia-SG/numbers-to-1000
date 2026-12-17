// src/components/simulations/StationDeliveryRoute.jsx
import React, { useState, useRef } from 'react';
import { playClickSound, playCorrectChime, playWrongSound, narrate } from '../../utils/audio.js';

const ROUTES = [
  {
    id: 1,
    shop: 'Paper Lantern Shop',
    prompt: 'Drive the van to Shop #260 between 200 and 300!',
    min: 200,
    max: 300,
    step: 10,
    start: 210,
    target: 260,
    clue: 'Count by 10s past 250: 250, then one more 10 is 260!',
  },
  {
    id: 2,
    shop: 'Ribbon Corner',
    prompt: 'Stop halfway between 400 and 500 — at Shop #450!',
    min: 400,
    max: 500,
    step: 10,
    start: 410,
    target: 450,
    clue: '450 sits right in the middle of 400 and 500.',
  },
  {
    id: 3,
    shop: 'Clay Bead Studio',
    prompt: 'Skip-count by 10s: 710 → 720 → 730 → ? Drive to the next shop!',
    min: 700,
    max: 800,
    step: 10,
    start: 710,
    target: 740,
    clue: 'Adding 10 to 730 lands right on 740!',
  },
  {
    id: 4,
    shop: 'Grand 1000 Depot',
    prompt: 'Skip-count by 100s: 600 → 700 → 800 → 900 → ? Reach the Grand Depot!',
    min: 500,
    max: 1000,
    step: 50,
    start: 600,
    target: 1000,
    clue: 'Ten hundreds equal 1,000 at the end of Lantern Street!',
  },
];

export function StationDeliveryRoute({ onComplete, audioEnabled = true }) {
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(ROUTES[0].start);
  const [comparePick, setComparePick] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [stationDone, setStationDone] = useState(false);
  const svgRef = useRef(null);
  const draggingRef = useRef(false);

  const route = ROUTES[round];
  const pct = ((pos - route.min) / (route.max - route.min)) * 100;

  const ticks = [];
  for (let v = route.min; v <= route.max; v += route.step) ticks.push(v);

  // Convert pointer clientX cleanly into SVG viewBox coordinates (x from 40 to 620)
  const updateFromPointer = (clientX) => {
    if (stationDone || !svgRef.current) return;
    const svg = svgRef.current;
    let svgX;
    try {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = 0;
      const ctm = svg.getScreenCTM();
      if (ctm) {
        svgX = pt.matrixTransform(ctm.inverse()).x;
      }
    } catch (_) {}

    if (svgX === undefined) {
      const rect = svg.getBoundingClientRect();
      svgX = ((clientX - rect.left) / rect.width) * 660;
    }

    const ratio = Math.max(0, Math.min(1, (svgX - 40) / 580));
    const rawVal = route.min + ratio * (route.max - route.min);
    const snapped = Math.round(rawVal / route.step) * route.step;
    const clamped = Math.max(route.min, Math.min(route.max, snapped));
    setPos(clamped);
    setFeedback(null);
  };

  const nudge = (delta) => {
    if (stationDone) return;
    playClickSound();
    setFeedback(null);
    setPos((p) => Math.max(route.min, Math.min(route.max, p + delta)));
  };

  const handleDeliver = () => {
    playClickSound();
    if (pos === route.target) {
      playCorrectChime();
      if (round + 1 >= ROUTES.length) {
        setFeedback({ status: 'correct', msg: 'Parcel delivered to 1,000! You mastered the Lantern Street Number Line!' });
        setStationDone(true);
        if (audioEnabled) {
          narrate('Brilliant! You drove all the way to one thousand on the number line!', true);
        }
      } else {
        setFeedback({ status: 'correct', msg: `Delivered to ${route.shop} (#${route.target})! ${route.clue}` });
        if (audioEnabled) {
          narrate(`Delivered to ${route.target}! Great number line skills!`, true);
        }
        setTimeout(() => {
          const nextRound = round + 1;
          setRound(nextRound);
          setPos(ROUTES[nextRound].start);
          setComparePick(null);
          setFeedback(null);
        }, 1300);
      }
    } else {
      playWrongSound();
      const diff = route.target - pos;
      setFeedback({
        status: 'wrong',
        msg:
          diff > 0
            ? `You stopped at ${pos}, which is ${diff} too low! Drive forward (+${route.step}) toward ${route.max}.`
            : `You stopped at ${pos}, which is ${Math.abs(diff)} too high! Back up (−${route.step}) toward ${route.min}.`,
      });
    }
  };

  const majorStep = route.max - route.min >= 400 ? 100 : 50;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* 1. Delivery Ticket Header */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-2.5 shadow-md shrink-0 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-black text-cyan-300 bg-cyan-400/15 px-2.5 py-0.5 rounded-full">
              Delivery {round + 1} / {ROUTES.length}
            </span>
            <span className="text-xs font-extrabold text-amber-300 truncate">{route.shop}</span>
          </div>
          <p className="text-xs sm:text-sm font-black text-white mt-0.5">{route.prompt}</p>
        </div>

        <div className="bg-[#0b041c] border border-amber-400/50 rounded-xl px-3 py-1 text-center shrink-0">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Van Stop</span>
          <span className="font-display font-black text-xl text-amber-300 leading-none">{pos}</span>
        </div>
      </div>

      {/* 2. Interactive Street Number Line with Delivery Van Artwork */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-3 shadow-md flex-1 min-h-0 flex flex-col justify-center relative overflow-hidden">
        {/* Van riding smoothly above the street */}
        <div className="relative w-full h-16 sm:h-20 mb-1">
          <div
            className="absolute bottom-0 -translate-x-1/2 transition-all duration-200 flex flex-col items-center pointer-events-none"
            style={{ left: `calc(${6 + (pct * 0.88)}%)` }}
          >
            <span className="bg-amber-400 text-slate-950 font-mono font-black text-[11px] px-2 py-0.5 rounded-full shadow-md mb-0.5">
              #{pos}
            </span>
            <img
              src="/assets/images/sim/delivery_van.jpg"
              alt="Delivery Van"
              className="w-16 h-10 sm:w-20 sm:h-12 object-contain rounded-lg border border-amber-400/40 bg-[#160b36]"
            />
          </div>
        </div>

        {/* Interactive SVG Road & Mileposts */}
        <svg
          ref={svgRef}
          viewBox="0 0 660 92"
          className="w-full cursor-pointer touch-none"
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateFromPointer(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
        >
          {/* Road base */}
          <rect x={24} y={32} width={612} height={18} rx={9} fill="#1f1248" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
          <line x1={40} y1={41} x2={620} y2={41} stroke="rgba(250,204,21,0.45)" strokeWidth={2} strokeDasharray="10 8" />

          {/* Tick marks */}
          {ticks.map((v, i) => {
            const x = 40 + (i / (ticks.length - 1)) * 580;
            const maj = v % majorStep === 0;
            const isSelected = v === pos;
            return (
              <g key={v}>
                <line
                  x1={x}
                  y1={maj ? 22 : 28}
                  x2={x}
                  y2={56}
                  stroke={isSelected ? '#facc15' : maj ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.35)'}
                  strokeWidth={isSelected ? 3.5 : maj ? 2.2 : 1.2}
                />
                {maj && (
                  <text
                    x={x}
                    y={76}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={800}
                    fill={isSelected ? '#facc15' : '#cbd5e1'}
                    fontFamily="Fredoka, Nunito, sans-serif"
                  >
                    {v}
                  </text>
                )}
              </g>
            );
          })}

          {/* Marker Pin */}
          <g transform={`translate(${40 + (pct / 100) * 580}, 41)`}>
            <circle r={9} fill={feedback?.status === 'correct' ? '#4ade80' : '#facc15'} stroke="#0c0424" strokeWidth={2.5} />
          </g>
        </svg>

        {/* Drive Controls */}
        <div className="flex items-center justify-center gap-3 mt-1">
          <button
            type="button"
            onClick={() => nudge(-route.step)}
            disabled={pos <= route.min || stationDone}
            className="btn-secondary text-xs py-1.5 px-4 rounded-full cursor-pointer disabled:opacity-35"
          >
            ◀ Back {route.step}
          </button>
          <span className="text-[11px] text-slate-300 font-bold hidden sm:inline">
            Tap or drag anywhere on the road!
          </span>
          <button
            type="button"
            onClick={() => nudge(route.step)}
            disabled={pos >= route.max || stationDone}
            className="btn-secondary text-xs py-1.5 px-4 rounded-full cursor-pointer disabled:opacity-35"
          >
            Drive +{route.step} ▶
          </button>
        </div>
      </div>

      {/* 3. Quick Compare Check & Deliver Action */}
      <div className="bg-[#120728]/95 border border-purple-400/35 rounded-2xl p-2.5 shadow-md shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-bold flex-wrap">
            <span className="text-amber-300">Bonus Check:</span>
            {(() => {
              const mid = (route.min + route.max) / 2;
              const isHalf = route.target === mid;
              const expected = isHalf ? 'Halfway' : route.target > mid ? String(route.max) : String(route.min);
              const choices = isHalf ? [String(route.min), 'Halfway', String(route.max)] : [String(route.min), String(route.max)];
              return (
                <>
                  <span className="text-slate-200">Where is {route.target} between {route.min} and {route.max}?</span>
                  {choices.map((opt) => {
                    const picked = comparePick === opt;
                    const right = opt === expected;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setComparePick(opt);
                        }}
                        className={`px-2.5 py-0.5 rounded-full border text-xs font-black cursor-pointer transition ${
                          picked
                            ? right
                              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                              : 'bg-rose-500/25 border-rose-400 text-rose-200'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:border-white/40'
                        }`}
                      >
                        {opt}{picked ? (right ? ' ✓' : ' ✗') : ''}
                      </button>
                    );
                  })}
                </>
              );
            })()}
          </div>

          {!stationDone ? (
            <button
              type="button"
              onClick={handleDeliver}
              className="btn-gold text-xs py-1.5 px-5 rounded-full cursor-pointer"
            >
              Deliver Parcel 📦
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="btn-gold text-xs py-1.5 px-5 rounded-full shadow-[0_0_16px_rgba(250,204,21,0.6)] cursor-pointer"
            >
              Complete Station C ✓
            </button>
          )}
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

export default StationDeliveryRoute;
