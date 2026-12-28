import {victoryXp} from './xp.mjs?v=e32b17cf7afd9dfc';

export function submitGuess(game, allowed, now = Date.now()) {
  const guess = game.input;
  if (game.completed || game.guesses.length >= 6 || game.guesses.includes(game.answer)) return 'finished';
  if (guess.length !== 5) return 'short';
  if (!allowed.has(guess)) return 'invalid';
  if (game.guesses.includes(guess)) return 'repeated';
  game.guesses.push(guess);
  game.input = '';
  if (guess === game.answer || game.guesses.length === 6) game.completed = now;
  if (guess === game.answer) game.xp = victoryXp(game.guesses.length, now - game.startedAt);
}

export const languages = ['de', 'ru', 'en'];
export const alphabets = {de: 'A-ZÄÖÜẞ', ru: 'А-Я', en: 'A-Z'};
export function normalize(word, lang = 'de') {
  const upper = word.normalize('NFC').replace(/ß/g, 'ẞ').toUpperCase();
  return lang === 'ru' ? upper.replace(/Ё/g, 'Е') : upper;
}

// First reserve exact matches, then consume the remaining occurrences.
export function scoreGuess(guess, answer) {
  const result = Array(5).fill('absent');
  const remaining = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) result[i] = 'correct';
    else remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    if (remaining[guess[i]] > 0) { result[i] = 'present'; remaining[guess[i]]--; }
  }
  return result;
}

function migrateUsedAnswers(state) {
  const used = new Set();
  for (const lang of languages) {
    const previous = state.history?.[lang];
    if (!Array.isArray(previous)) continue;
    for (const word of previous) if (typeof word === 'string') used.add(normalize(word, lang));
  }
  for (const round of Object.values(state.games)) {
    if (typeof round?.answer === 'string' && (round.mode === 'free' || round.completed)) {
      used.add(normalize(round.answer, round.lang));
    }
  }
  return [...used];
}

const START_ROUNDS = 8;

// The upper bucket bit splits the starter vocabulary into two stable groups.
function starterBucket(word) {
  let hash = 2166136261;
  for (let i = 0; i < word.length; i++) hash = Math.imul(hash ^ word.charCodeAt(i), 16777619);
  return (hash >>> 16) & 63;
}

export function starterChoices(words, side, mask = 0) {
  if (side !== 0 && side !== 1) return words;
  return words.filter(word => {
    const bucket = starterBucket(word);
    return (bucket >>> 5) === side && !(mask & (1 << (bucket & 31)));
  });
}

export function readStartInvite(hash) {
  const parts = /^#start=([01])\.([\da-z]{1,7})\.([\da-z]{1,7})\.([\da-z]{1,7})$/.exec(hash);
  if (!parts) return null;
  const masks = parts.slice(2).map(value => parseInt(value, 36));
  if (masks.some(mask => mask > 0xffffffff)) return null;
  return {side:Number(parts[1]), masks:Object.fromEntries(languages.map((lang, i) => [lang, masks[i]]))};
}

export function startInviteHash(opening) {
  const masks = languages.map(lang => (opening.legacyMasks?.[lang] >>> 0).toString(36));
  return `#start=${opening.side}.${masks.join('.')}`;
}

export function prepareOpening(state, invite, starterLists, random = Math.random) {
  if (state.opening?.side === 0 || state.opening?.side === 1) return;
  if (!Array.isArray(state.usedAnswers)) state.usedAnswers = migrateUsedAnswers(state);
  const knownLanguages = new Map(Object.values(state.games).filter(round => round?.answer).map(round => [round.answer, round.lang]));
  const legacyMasks = Object.fromEntries(languages.map(lang => {
    const starters = new Set(starterLists[lang]);
    const previousStarters = state.usedAnswers.filter(word => starters.has(word) && (knownLanguages.get(word) ?? lang) === lang);
    const mask = previousStarters.slice(0, START_ROUNDS).reduce((bits, word) => bits | (1 << (starterBucket(word) & 31)), 0);
    return [lang, mask >>> 0];
  }));
  state.opening = {side:invite ? 1 - invite.side : Math.floor(random() * 2), legacyMasks, avoid:invite?.masks};
}

function openingPool(state, lang, used, starterAnswers, standardAnswers) {
  const gradualOpening = lang === 'de' || lang === 'ru';
  const standardLimit = gradualOpening ? 64 : 24;
  let completed = 0;
  for (const key in state.games) {
    const round = state.games[key];
    if (round?.lang === lang && round.completed && ++completed >= standardLimit) return {words:[], completed};
  }
  // Alternate familiar and standard words through round 24 in German and Russian.
  if (completed < START_ROUNDS || (gradualOpening && completed < 24 && completed % 2 === 0)) {
    const starters = starterChoices(starterAnswers, state.opening?.side, state.opening?.avoid?.[lang])
      .filter(word => !used.has(word));
    if (starters.length) return {words:starters, completed};
  }
  // Reserve umlaut pictures for the scheduled practice rounds.
  const practice = completed >= 24 && completed % 4 === 0;
  const words = standardAnswers.filter(word => !used.has(word) && (lang !== 'de' || practice || !/[ÄÖÜ]/.test(word)));
  return {words, completed};
}

function variedChoices(remaining, recentAnswers, answers, preferUmlaut, previous) {
  const vocabulary = new Set(answers);
  const endings = [];
  for (let i = recentAnswers.length-1; i >= 0 && endings.length < 3; i--) {
    const word = recentAnswers[i];
    if (vocabulary.has(word)) endings.push(word.at(-1));
  }
  // A bilingual word drawn in another language can mask this language's last round.
  const lastEnding = previous?.at(-1) ?? endings[0];
  const different = remaining.filter(word => word.at(-1) !== lastEnding);
  const eligible = different.length ? different : remaining;
  const umlauts = preferUmlaut ? eligible.filter(word => /[ÄÖÜ]/.test(word)) : [];
  const pool = umlauts.length ? umlauts : eligible;
  const freshEndings = pool.filter(word => !endings.includes(word.at(-1)));
  return freshEndings.length ? freshEndings : pool;
}

export function getPuzzle(state, {lang, answers, allowed, retired = new Set(), starterAnswers = [], standardAnswers = [], next = false, now = Date.now(), createId = () => crypto.randomUUID(), random = Math.random}) {
  if (!Array.isArray(state.usedAnswers)) state.usedAnswers = migrateUsedAnswers(state);
  const previousKey = state.free[lang];
  const game = state.games[previousKey];
  if (!next && game?.lang === lang && game.mode === 'free' && allowed.has(game.answer) &&
      (game.completed || !retired.has(game.answer)) &&
      Array.isArray(game.guesses) && game.guesses.length <= 6 &&
      game.guesses.every(word => allowed.has(word))) {
    if (game.completed && game.guesses.length < 6 && !game.guesses.includes(game.answer)) {
      // A partial save with a stale completion timestamp must remain playable.
      delete game.completed;
      delete game.xp;
    }
    return {key: previousKey, game};
  }

  const used = new Set(state.usedAnswers);
  const {words, completed} = openingPool(state, lang, used, starterAnswers, standardAnswers);
  const remaining = words.length ? words : answers.filter(word => !used.has(word));
  if (previousKey && !game?.completed) delete state.games[previousKey];
  if (remaining.length === 0) {
    delete state.free[lang];
    return {key:'', game:null};
  }
  const preferUmlaut = lang === 'de' && completed >= 24 && completed < 64 && completed % 4 === 0;
  const choices = variedChoices(remaining, state.usedAnswers, answers, preferUmlaut, game?.answer);
  const answer = choices[Math.floor(random() * choices.length)];
  state.usedAnswers.push(answer);
  const key = `free:${lang}:${createId()}`;
  state.free[lang] = key;
  const newGame = {lang, mode:'free', answer, guesses:[], input:'', created:now};
  state.games[key] = newGame;
  return {key, game:newGame};
}
export function keyboardStates(guesses, answer) {
  const states = {}, rank = {absent: 1, present: 2, correct: 3};
  for (const guess of guesses) scoreGuess(guess, answer).forEach((state, i) => {
    if ((rank[states[guess[i]]] || 0) < rank[state]) states[guess[i]] = state;
  });
  return states;
}

export function reconcileRound(saved, draft) {
  if (!saved) return draft.completed ? draft : undefined;
  // A stale tab may edit its draft, but it must not replace a submitted guess.
  if (saved.completed || saved.guesses.length > draft.guesses.length ||
      saved.guesses.some((word, index) => word !== draft.guesses[index])) return saved;
  return draft;
}

// A reload may cancel a queued Web Lock. Replay only the unsaved suffix
// of the same puzzle, using the normal validation, scoring and XP rules.
export function recoverSubmission(saved, pending, allowed) {
  if (!saved || saved.completed || !pending || saved.lang !== pending.lang ||
      saved.answer !== pending.answer || saved.created !== pending.created ||
      !Array.isArray(saved.guesses) || !Array.isArray(pending.guesses) ||
      pending.guesses.length <= saved.guesses.length || pending.guesses.length > 6 ||
      reconcileRound(saved, pending) !== pending) return saved;
  const round = {...saved, guesses:[...saved.guesses]};
  if (Number.isFinite(pending.startedAt) && pending.startedAt > 0) round.startedAt ??= pending.startedAt;
  for (const word of pending.guesses.slice(saved.guesses.length)) {
    if (typeof word !== 'string') return saved;
    round.input = word;
    if (submitGuess(round, allowed, pending.completed)) return saved;
  }
  if ((round.guesses.includes(round.answer) || round.guesses.length === 6) &&
      (!Number.isFinite(pending.completed) || pending.completed <= 0)) return saved;
  return round;
}

export function restoreInput(round, draft) {
  if (round.completed || draft?.afterGuess !== round.guesses.length ||
      typeof draft.input !== 'string' || !new RegExp(`^[${alphabets[round.lang]}]{0,5}$`).test(draft.input)) return;
  round.input = draft.input;
  if (Number.isFinite(draft.startedAt) && draft.startedAt > 0) round.startedAt ??= draft.startedAt;
}

export function shareText(game, lang) {
  const won = game.guesses.includes(game.answer);
  const emoji = {correct: '🟩', present: '🟨', absent: '⬜'};
  return `Wortivo by Fabian L. · ${lang.toUpperCase()}\n${won ? game.guesses.length : 'X'}/6\n\n` + game.guesses.map(g => scoreGuess(g, game.answer).map(s => emoji[s]).join('')).join('\n');
}
