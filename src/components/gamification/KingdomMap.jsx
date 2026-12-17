// src/components/gamification/KingdomMap.jsx
import React from 'react';
import { WORLDS } from '../../config/worlds.config.js';
import { StarRating } from './StarRating.jsx';

export function KingdomMap({
  worldResults = Array(10).fill(null),
  onSelectWorld,
}) {
  return (
    <div className="w-full flex flex-col items-center">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3.5 w-full p-1">
        {WORLDS.map((w, idx) => {
          const isUnlocked = idx === 0 || (worldResults[idx - 1] != null && worldResults[idx - 1] > 0);
          const stars = worldResults[idx] || 0;
          const hasPlayed = worldResults[idx] != null && worldResults[idx] > 0;

          return (
            <button
              key={w.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => isUnlocked && onSelectWorld(idx)}
              style={{
                borderColor: isUnlocked ? `${w.accent}80` : 'rgba(255,255,255,0.1)',
              }}
              className={`p-2.5 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all duration-300 min-h-[125px] sm:min-h-[140px] ${
                isUnlocked
                  ? 'bg-[#14082c]/95 hover:scale-[1.03] cursor-pointer shadow-xl'
                  : 'bg-[#100724]/40 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="w-full flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="bg-white/10 px-2 py-0.5 rounded-md font-mono">World {idx + 1}</span>
                <span style={{ color: w.accent }} className="font-extrabold">
                  {isUnlocked ? (hasPlayed ? `${stars}★` : 'OPEN') : 'LOCK'}
                </span>
              </div>

              <span className="text-3xl sm:text-4xl my-1 drop-shadow-md">
                {isUnlocked ? w.emoji : '🔒'}
              </span>

              <div className="w-full">
                <span className="font-display font-extrabold text-white text-xs sm:text-sm leading-tight line-clamp-1 block">
                  {w.name}
                </span>
                <span className="text-[10px] text-slate-300 block line-clamp-1 mt-0.5">
                  {w.boss.name}
                </span>
              </div>

              <div className="mt-1">
                {isUnlocked ? (
                  hasPlayed ? (
                    <StarRating stars={stars} size="sm" />
                  ) : (
                    <span className="text-emerald-400 text-[11px] font-bold">Play →</span>
                  )
                ) : (
                  <span className="text-slate-400 text-[9px] font-semibold">Needs 1★ in W{idx}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default KingdomMap;
