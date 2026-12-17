// utils/scoring.js — XP and Star calculation helpers

export function calcXP({ attempts = 1, hintsUsed = 0, streak = 0 } = {}) {
  const base = attempts <= 1 && hintsUsed === 0 ? 10 : hintsUsed > 0 ? 5 : 7;
  const streakBonus = streak >= 5 ? 5 : streak >= 3 ? 2 : 0;
  return base + streakBonus;
}

export function calcStarsNormalised(correct, total = 10) {
  if (!total || total <= 0) return 0;
  const ratio = correct / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}
