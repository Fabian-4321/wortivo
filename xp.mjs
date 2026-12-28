const BASE_XP = [180, 150, 125, 105, 90, 75];
export const RANK_THRESHOLDS = [0, 250, 650, 1200, 2000, 3200, 5000, 7500];
export const LEGEND_STEP = 2500;
export const XP_STEP = 5;
export const roundXp = value => Math.ceil(value / XP_STEP) * XP_STEP;

export function victoryXp(attempts, elapsedMs) {
  const base = BASE_XP[attempts - 1];
  if (!Number.isInteger(attempts) || base === undefined) return 0;
  const bonus = Number.isFinite(elapsedMs) && elapsedMs >= 0
    ? Math.max(0, 60 - Math.floor(elapsedMs / 1000))
    : 0;
  return roundXp(base + bonus);
}

export function recordedXp(game) {
  if (!game?.completed || !Array.isArray(game.guesses) || game.guesses.at(-1) !== game.answer) return 0;
  return Number.isInteger(game.xp) && game.xp >= 0 && game.xp <= 240 ? game.xp : 0;
}

export function earnedXp(game) {
  return roundXp(recordedXp(game));
}

export function totalXp(games) {
  // Round the legacy balance once. Rounding each old win separately would
  // give long-time players a large, unexpected bonus on their next visit.
  return roundXp(Object.values(games).reduce((total, game) => total + recordedXp(game), 0));
}

export function rankProgress(xp) {
  const lastRank = RANK_THRESHOLDS.length - 1;
  const legendStart = RANK_THRESHOLDS[lastRank];
  const rank = xp >= legendStart
    ? lastRank + Math.floor((xp - legendStart) / LEGEND_STEP)
    : RANK_THRESHOLDS.findLastIndex(threshold => xp >= threshold);
  const start = RANK_THRESHOLDS[rank] ?? legendStart + (rank - lastRank) * LEGEND_STEP;
  const next = RANK_THRESHOLDS[rank + 1] ?? start + LEGEND_STEP;
  return {rank, current:xp - start, target:next - start};
}
