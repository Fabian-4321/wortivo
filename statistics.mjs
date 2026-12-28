import {recordedXp, roundXp} from './xp.mjs?v=b1be25ff19cdc476';

const DAY_MS = 86400000;

function isFinished(round) {
  return Number.isFinite(round?.completed) && round.completed > 0 &&
    Array.isArray(round.guesses) && (round.guesses.includes(round.answer) || round.guesses.length === 6);
}

export function roundStats(games, lang) {
  const completed = Object.values(games).filter(round => (lang === undefined || round?.lang === lang) && isFinished(round))
    .sort((a, b) => a.completed - b.completed);
  const distribution = Array(6).fill(0);
  let wins = 0;
  let streak = 0;
  for (const round of completed) {
    const solvedAt = round.guesses.indexOf(round.answer);
    if (solvedAt >= 0) {
      wins++;
      streak++;
      distribution[solvedAt]++;
    } else {
      streak = 0;
    }
  }
  const played = completed.length;
  const winRate = played ? Math.round(wins / played * 100) : null;
  return {played, wins, losses:played - wins, winRate, lossRate:played ? 100 - winRate : null, streak, distribution};
}

function calendarDay(date) {
  // Use the player's calendar day without allowing DST to distort the x-axis.
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

export function xpRange(period, now = new Date()) {
  const year = now.getFullYear(), month = now.getMonth(), date = now.getDate();
  const midnight = new Date(year, month, date);
  const tomorrow = new Date(year, month, date + 1);
  const today = calendarDay(now);
  const intraday = period === 'today';
  const first = intraday ? midnight : period === 'year' ? new Date(year - 1, month, date + 1) : new Date(year, month, date - 6);
  const fraction = (now - midnight) / (tomorrow - midnight);
  return {from:+first, until:+now, start:calendarDay(first), end:intraday ? today+1 : today,
    through:intraday ? today+fraction : today, today, intraday, midnight:+midnight, dayLength:tomorrow-midnight};
}

export function xpHistory(games, now = new Date(), range) {
  const earnings = new Map();
  let lastDay = calendarDay(now);
  for (const round of Object.values(games)) {
    if (!isFinished(round)) continue;
    if (range && (round.completed < range.from || round.completed > range.until)) continue;
    const date = new Date(round.completed);
    if (!Number.isFinite(date.getTime())) continue;
    const day = range?.intraday ? range.today + (round.completed - range.midnight) / range.dayLength : calendarDay(date);
    lastDay = Math.max(lastDay, day);
    const xp = recordedXp(round);
    if (xp > 0) earnings.set(day, (earnings.get(day) ?? 0) + xp);
  }
  let total = 0;
  const points = [...earnings].sort(([a],[b]) => a - b).map(([day, xp]) => {
    total += xp;
    return {day, total:roundXp(total)};
  });
  if (!range && points.length && lastDay > points.at(-1).day) points.push({day:lastDay,total:roundXp(total)});
  return points;
}

export function plotXp(points, range) {
  const first = range?.start ?? points[0].day - 1;
  const last = points.at(-1);
  const total = last?.total ?? 0;
  const ceiling = Math.max(100, Math.ceil(total / 100) * 100);
  const end = range?.end ?? last.day;
  const bottom = 106;
  const x = day => 8 + (day - first) / (end - first) * 284;
  const y = total => bottom - total / ceiling * 100;
  let path = 'M8 106';
  let previousTotal = 0;
  for (const point of points) {
    path += ` H${x(point.day).toFixed(2)}`;
    if (point.total !== previousTotal) path += ` V${y(point.total).toFixed(2)}`;
    previousTotal = point.total;
  }
  const endX = range ? x(range.through) : 292;
  if (range) path += ` H${endX.toFixed(2)}`;
  return {
    path, area:`${path} L${endX.toFixed(2)} 106 Z`, endX, endY:y(total), ceiling, total,
    firstDate:new Date((range ? first : first+1) * DAY_MS), lastDate:new Date((range?.today ?? last.day) * DAY_MS),
  };
}
