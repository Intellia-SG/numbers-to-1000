// utils/badgeEngine.js — Gamification badge definitions and evaluator

export const BADGES = [
  {
    id: 'first_correct',
    name: 'Number Spark',
    icon: '✨',
    desc: 'Answer your first number challenge correctly',
  },
  {
    id: 'streak_3',
    name: 'Pattern Spotter',
    icon: '🔥',
    desc: 'Get 3 answers right in a row',
  },
  {
    id: 'streak_5',
    name: 'Place Value Star',
    icon: '⚡',
    desc: 'Get 5 answers right in a row',
  },
  {
    id: 'streak_10',
    name: 'Thousand Streak',
    icon: '🌟',
    desc: 'Reach a super streak of 10 in a row',
  },
  {
    id: 'sim_all',
    name: 'Lab Certified',
    icon: '🧪',
    desc: 'Complete all 3 simulation stations (A, B, and C)',
  },
  {
    id: 'world_3star',
    name: 'Triple Star Explorer',
    icon: '⭐',
    desc: 'Earn all 3 stars in any world',
  },
  {
    id: 'boss_won',
    name: 'Boss Challenger',
    icon: '👑',
    desc: 'Win a Boss Battle in any world',
  },
  {
    id: 'answered_20',
    name: '20-Question Pro',
    icon: '🎯',
    desc: 'Answer 20 questions across the worlds',
  },
  {
    id: 'journey_complete',
    name: 'Thousand Champion',
    icon: '🎖️',
    desc: 'Complete the Numbers to 1000 learning journey',
  },
];

export function checkBadges(state = {}) {
  const unlocked = [];
  const currentBadges = state.badges || [];

  const {
    totalCorrect = 0,
    totalAnswered = 0,
    streak = 0,
    bestStreak = 0,
    simCompleted = [],
    worldResults = [],
    bossesDefeated = 0,
    journeyComplete = false,
  } = state;

  const effectiveStreak = Math.max(streak, bestStreak);

  const tryAdd = (id, cond) => {
    if (cond && !currentBadges.includes(id)) {
      const b = BADGES.find((item) => item.id === id);
      if (b) unlocked.push(b);
    }
  };

  tryAdd('first_correct', totalCorrect >= 1);
  tryAdd('streak_3', effectiveStreak >= 3);
  tryAdd('streak_5', effectiveStreak >= 5);
  tryAdd('streak_10', effectiveStreak >= 10);
  tryAdd('sim_all', simCompleted.length >= 3 && simCompleted.slice(0, 3).every(Boolean));
  tryAdd('world_3star', worldResults.some((r) => (r || 0) >= 3));
  tryAdd('boss_won', bossesDefeated >= 1);
  tryAdd('answered_20', totalAnswered >= 20);
  tryAdd('journey_complete', journeyComplete);

  return unlocked;
}
