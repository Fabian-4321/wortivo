import {rankProgress} from './xp.mjs?v=a4a1ff7fba936731';

const FIRST_IMPACT = 630;
const LEVEL_HOLD = 210;
const CHARGE_TIME = 1040;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const ease = t => t * t * (3 - 2 * t);

// One earned reward can span a rank boundary. Always show the full old
// bar before rolling over, including when a win hits the threshold exactly.
export function chargeSteps(from, total) {
  const steps = [];
  let begin = FIRST_IMPACT;
  let amount = from;
  while (amount < total) {
    const {rank, current, target} = rankProgress(amount);
    const gain = Math.min(total - amount, target - current);
    const duration = Math.max(310, CHARGE_TIME * gain / (total - from));
    const end = begin + duration;
    steps.push({rank, target, current, gain, begin, end});
    begin = end + LEVEL_HOLD;
    amount += gain;
  }
  return steps;
}

export function progressAt(steps, total, time) {
  for (const step of steps) {
    const {rank, current, target, begin, end, gain} = step;
    if (time >= end + LEVEL_HOLD) continue;
    const t = clamp((time - begin) / (end - begin), 0, 1);
    return {rank, current: current + gain * ease(t), target};
  }
  return rankProgress(total);
}

function spawnSparks(layer, steps, reward) {
  const sparks = [];
  for (const step of steps) {
    const n = Math.max(2, Math.round(8 * step.gain / reward));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const node = document.createElement('i');
      layer.append(node);
      const duration = 410 + (i % 3) * 40;
      const arrival = step.begin + (step.end - step.begin) * t;
      sparks.push({
        node, arrival, duration, start:arrival - duration,
        landing:(step.current + step.gain * ease(t)) / step.target,
        arc:14 + (i * 13) % 23, size:i % 3 === 1 ? .75 : 1,
      });
    }
  }
  return sparks;
}

// Positions are relative to the XP panel, so the flight stays attached to
// the progress bar as the result dialog scrolls, moves or changes columns.
function flightPath(panel) {
  const origin = panel.getBoundingClientRect();
  const badge = panel.querySelector('.xp-reward').getBoundingClientRect();
  const track = panel.querySelector('.xp-track').getBoundingClientRect();
  return {
    x:badge.right - origin.left + 5, y:badge.bottom - origin.top - 5,
    left:track.left - origin.left, bottom:track.top - origin.top + track.height / 2,
    width:track.width,
  };
}

function fly(sparks, path, time) {
  let intensity = 0;
  for (const spark of sparks) {
    const {node, start, duration, arrival, landing, arc, size} = spark;
    if (time < start || !node.isConnected) continue;
    if (time >= arrival) {
      intensity = Math.max(intensity, 1 - (time - arrival) / 180);
      node.hidden = true;
      continue;
    }
    const t = (time - start) / duration;
    const endX = path.left + clamp(landing * path.width, 4, path.width - 4);
    const dx = endX - path.x, dy = path.bottom - path.y;
    // At the start of a new level the target is to the left of the
    // reward. Curve below the number so it stays legible throughout.
    const bend = dx < 0 ? -Math.min(dy * .28, arc / 3) : Math.min(arc, dx * .28);
    const x = path.x + dx * t;
    const y = path.y + dy * t - bend * 4 * t * (1 - t);
    const angle = Math.atan2(dy - bend * 4 * (1 - 2*t), dx);
    const scale = size * Math.min(1, t * 5, (1 - t) * 5 + .32);
    node.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}rad) scale(${scale})`;
  }
  return intensity;
}

// Visual only. The round has already been saved. No interaction is gated on
// this animation and neither its completion nor cancellation starts a game.
export function animateReward(panel, from, total, draw, advanceStreak) {
  const steps = chargeSteps(from, total);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = panel.querySelector('.xp-flight');
  const sparks = spawnSparks(layer, steps, total - from);
  const last = steps.at(-1);
  const end = last.end + LEVEL_HOLD + 140;
  let path, frame, start, raised = false, finished = false;
  const observer = new ResizeObserver(() => { path = undefined; });
  observer.observe(panel);
  const refresh = () => { path = undefined; };
  window.addEventListener('resize', refresh);
  reduce.addEventListener('change', finish);
  document.addEventListener('visibilitychange', finish);
  panel.classList.add('receiving');
  draw(rankProgress(from));
  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize', refresh);
    reduce.removeEventListener('change', finish);
    document.removeEventListener('visibilitychange', finish);
    layer.replaceChildren();
    panel.classList.remove('receiving');
    panel.style.removeProperty('--pulse');
    if (!raised) advanceStreak();
    draw(rankProgress(total));
  }
  function tick(now) {
    start ??= now;
    const time = now - start;
    if (!panel.isConnected || time >= end || reduce.matches || document.hidden) return finish();
    if (!raised && time >= 300) {
      raised = true;
      advanceStreak();
    }
    path ??= flightPath(panel);
    const pulse = fly(sparks, path, time);
    panel.style.setProperty('--pulse', pulse.toFixed(2));
    draw(progressAt(steps, total, time));
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return finish;
}
