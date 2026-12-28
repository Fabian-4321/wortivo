import {alphabets, getPuzzle, keyboardStates, languages, normalize, prepareOpening, readStartInvite, reconcileRound, recoverSubmission, restoreInput, scoreGuess, shareText, startInviteHash, submitGuess} from './core.mjs?v=e32b17cf7afd9dfc';
import {answerTiers} from './answer-tiers.mjs?v=e32b17cf7afd9dfc';
import {RANK_THRESHOLDS, LEGEND_STEP, XP_STEP, earnedXp, rankProgress, totalXp} from './xp.mjs?v=e32b17cf7afd9dfc';
import {symbolFile} from './symbol.mjs?v=e32b17cf7afd9dfc';
import {bindLookup} from './lexicon.mjs?v=e32b17cf7afd9dfc';
import {animateReward} from './reward.mjs?v=e32b17cf7afd9dfc';
import {plotXp, roundStats, xpHistory, xpRange} from './statistics.mjs?v=e32b17cf7afd9dfc';

const $ = id => document.getElementById(id);
const releaseQuery = new URL(import.meta.url).search;
const incomingInvite = readStartInvite(location.hash);
const starterLists = Object.fromEntries(languages.map(lang => [lang, answerTiers[lang].starter]));
const KEY = 'wortle-state-v1';
const draftKey = roundKey => `${KEY}:input:${roundKey}`;
let stopReward, stopLookup, pendingReveal, resultImage;
const languageNames = {de:'Deutsch', ru:'Русский', en:'English'};
const keyboardRows = {
  de: ['QWERTZUIOPÜ','ASDFGHJKLÖÄ','YXCVBNMẞ'],
  ru: ['ЙЦУКЕНГШЩЗХЪ','ФЫВАПРОЛДЖЭ','ЯЧСМИТЬБЮ'],
  en: ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],
};
let chartPeriod = 'week';
const copy = {
  de: {
    correct:'Richtige Stelle', present:'Andere Stelle', absent:'Nicht im Wort',
    attempt:n=>`Versuch ${n} von 6`, loading:'Wörterbuch wird geladen …', short:'Bitte fünf Buchstaben eingeben.', invalid:'Nicht im Wörterbuch.', repeated:'Dieses Wort hast du schon versucht.',
    newGame:'Neues Wort', about:'Wörter & Datenschutz', help:'Spielanleitung', stats:'Statistik', close:'Schließen', retry:'Erneut versuchen', error:'Das Wörterbuch konnte nicht geladen werden. Prüfe bitte deine Verbindung.',
    lost:'Verloren', won:'Gewonnen', answer:'Das richtige Wort', solved:n=>`In ${n} von 6 Versuchen gelöst.`, share:'Ergebnis teilen', copied:'Ergebnis kopiert!', copyFail:'Kopiere dein Ergebnis hier:', next:'Nächstes Wort', back:'Zurück zum Spiel',
    played:'Gespielt', winRate:'Siegquote', lossRate:'Niederlagen', streak:'Serie', distribution:'Versuche bis zur Lösung', empty:'Deine Statistik beginnt mit dem ersten abgeschlossenen Rätsel.', storage:'Dein Browser erlaubt kein Speichern. Der Fortschritt bleibt nur bis zum Schließen dieser Seite erhalten.',
    xpChart:'XP-Verlauf', xpAxis:(total, first, last)=>`Insgesamt ${total} XP. Zeitraum: ${first} bis ${last}.`,
    board:'Spielfeld, sechs Versuche mit je fünf Buchstaben', keyboard:'Bildschirmtastatur', language:'Sprache', legend:'Farblegende', enter:'Enter', delete:'Buchstaben löschen',
    state:{correct:'richtige Stelle',present:'andere Stelle',absent:'nicht im Wort',empty:'leer'},
    helpText:'Errate das Wort mit fünf Buchstaben. Du hast sechs Versuche.',
    helpInput:'Gib ein Wort ein und drück Enter. Die Farben zeigen dir, welche Buchstaben passen.',
    invite:'Spiel teilen', copyLink:'Spiel-Link kopieren', linkCopied:'Spiel-Link kopiert!',
    exhausted:'Du hast alle verfügbaren Lösungen für diese Sprache gespielt. Wähle oben eine andere Sprache.',
    nextResult:'Zum Ergebnis',
    dictionary:'Wörterbuch', entries:'Einträge', search:'Wort suchen', lookupHint:'Gib ein Wort oder seinen Anfang ein.',
    playable:'Dieses Wort kannst du spielen.', accepted:'Spielbar', listed:'Im Wörterbuch. Ein Tipp braucht fünf Buchstaben aus der Spieltastatur.',
    notFound:'Kein genauer Treffer.', suggestions:'Passende Wörter', lookupError:'Wortliste nicht geladen. Versuche es erneut.',
    aboutText:'Wortivo kombiniert Hunspell mit weiteren Wortlisten für Deutsch, Russisch und Englisch. Die Suche enthält auch längere und kürzere Wörter.',
    aboutLimit:'Du kannst Wörter mit fünf Buchstaben spielen, darunter auch seltene Formen und Eigennamen. Als Lösungen kommen ausgewählte geläufige Wörter vor.',
    privacyTitle:'Dein Spiel bleibt bei dir.', privacy:'Spielfortschritt und Statistik werden nur lokal in deinem Browser gespeichert. Wortivo by Fabian L. nutzt keine Werbung, keine Analyse-Tracker und kein Spielkonto. Das Hosting kann technisch notwendige Zugriffsdaten verarbeiten.',
    sources:'Quellen & Lizenzen', words:'zulässige Wörter', answers:'Lösungswörter',
    example:'WORTE', boardRow:n=>`Versuch ${n}`, home:'Wortivo by Fabian L. Startseite',
    ranks:['Einsteiger','Wortfinder','Wortkenner','Wortprofi','Wortmeister','Wortexperte','Wortkünstler','Wortlegende'],
    rankLabel:(level,name)=>`Rang ${level} · ${name}`, xpProgress:'XP bis zum nächsten Rang',
    streakLabel:(count, formatted)=>`${formatted} ${count === 1 ? 'Sieg' : 'Siege'} in Folge`,
    chartPeriods:{today:'Heute',week:'7 Tage',year:'1 Jahr'}, chartPeriodLabel:'Zeitraum', allStats:'Alle Sprachen · alle Runden',
  },
  ru: {
    correct:'На своём месте', present:'В другом месте', absent:'Нет в слове',
    attempt:n=>`Попытка ${n} из 6`, loading:'Загружаем словарь…', short:'Введите пять букв.', invalid:'Этого слова нет в словаре.', repeated:'Это слово уже было.',
    newGame:'Новое слово', about:'Слова и данные', help:'Как играть', stats:'Статистика', close:'Закрыть', retry:'Попробовать снова', error:'Не удалось загрузить словарь. Проверьте подключение к интернету.',
    lost:'Вы проиграли', won:'Вы выиграли', answer:'Правильное слово', solved:n=>`Угадано за ${n} из 6 попыток.`, share:'Поделиться', copied:'Результат скопирован!', copyFail:'Скопируйте свой результат:', next:'Следующее слово', back:'Вернуться к игре',
    played:'Сыграно', winRate:'Победы', lossRate:'Поражения', streak:'Серия', distribution:'Попытки до победы', empty:'Статистика появится после первой завершённой игры.', storage:'Браузер не разрешает сохранение. Прогресс останется только до закрытия страницы.',
    xpChart:'История XP', xpAxis:(total, first, last)=>`Всего ${total} XP. Период: с ${first} по ${last}.`,
    board:'Игровое поле: шесть попыток по пять букв', keyboard:'Экранная клавиатура', language:'Язык', legend:'Значение цветов', enter:'Ввод', delete:'Удалить букву',
    state:{correct:'на своём месте',present:'в другом месте',absent:'нет в слове',empty:'пусто'},
    helpText:'Угадайте слово из пяти букв. У вас шесть попыток.',
    helpInput:'Введите слово и нажмите «Ввод». Цвета подскажут, какие буквы подходят.',
    invite:'Поделиться игрой', copyLink:'Скопировать ссылку на игру', linkCopied:'Ссылка скопирована!',
    exhausted:'Вы сыграли со всеми доступными словами для этого языка. Выберите другой язык вверху.',
    nextResult:'К результату',
    dictionary:'Словарь', entries:'записей', search:'Найти слово', lookupHint:'Введи слово или его начало.',
    playable:'Это слово можно использовать в игре.', accepted:'Подходит', listed:'Есть в словаре. В игре нужны пять букв с клавиатуры.',
    notFound:'Точного совпадения нет.', suggestions:'Подходящие слова', lookupError:'Не удалось загрузить список. Попробуй ещё раз.',
    aboutText:'Wortivo объединяет словари Hunspell с дополнительными списками русских, немецких и английских слов. Поиск работает для слов любой длины.',
    aboutLimit:'В игре можно вводить слова из пяти букв, в том числе редкие формы и имена собственные. В ответах встречаются знакомые слова из отдельного списка.',
    privacyTitle:'Ваша игра остаётся у вас.', privacy:'Прогресс и статистика сохраняются только в вашем браузере. В Wortivo by Fabian L. нет рекламы, аналитических трекеров и игровых аккаунтов. Хостинг может обрабатывать технические данные доступа.',
    sources:'Источники и лицензии', words:'допустимых слов', answers:'слов для ответов',
    example:'СЛОВО', boardRow:n=>`Попытка ${n}`, home:'Главная страница Wortivo by Fabian L.',
    ranks:['Новичок','Искатель слов','Знаток слов','Профи','Мастер слов','Эксперт','Виртуоз','Легенда'],
    rankLabel:(level,name)=>`Ранг ${level} · ${name}`, xpProgress:'XP до следующего ранга',
    streakLabel:(_, formatted)=>`Серия побед: ${formatted}`,
    chartPeriods:{today:'Сегодня',week:'7 дней',year:'1 год'}, chartPeriodLabel:'Период', allStats:'Все языки · все игры',
  },
  en: {
    correct:'Right spot', present:'Different spot', absent:'Not in the word',
    attempt:n=>`Guess ${n} of 6`, loading:'Loading dictionary…', short:'Enter five letters.', invalid:'Not in the dictionary.', repeated:'You’ve already tried that word.',
    newGame:'New word', about:'Words & privacy', help:'How to play', stats:'Statistics', close:'Close', retry:'Try again', error:'The dictionary couldn’t load. Check your connection.',
    lost:'You lost', won:'You won', answer:'The correct word', solved:n=>`Solved in ${n} of 6 guesses.`, share:'Share result', copied:'Result copied!', copyFail:'Copy your result:', next:'Next word', back:'Back to the game',
    played:'Played', winRate:'Win rate', lossRate:'Loss rate', streak:'Streak', distribution:'Guesses to solve', empty:'Your statistics will appear after you finish your first puzzle.', storage:'Your browser doesn’t allow saving. Progress lasts until you close this page.',
    xpChart:'XP over time', xpAxis:(total, first, last)=>`${total} XP in total, from ${first} to ${last}.`,
    board:'Game board with six rows of five letters', keyboard:'On-screen keyboard', language:'Language', legend:'Color key', enter:'Enter', delete:'Delete a letter',
    state:{correct:'right spot',present:'different spot',absent:'not in the word',empty:'empty'},
    helpText:'Guess the five-letter word. You have six tries.',
    helpInput:'Enter a word and press Enter. The colors show which letters fit.',
    invite:'Share game', copyLink:'Copy game link', linkCopied:'Game link copied!',
    exhausted:'You’ve played all the available answers in this language. Choose another language above.',
    nextResult:'Show result',
    dictionary:'Dictionary', entries:'entries', search:'Search for a word', lookupHint:'Type a word or its first letters.',
    playable:'You can play this word.', accepted:'Playable', listed:'In the dictionary. A guess needs five letters from the game keyboard.',
    notFound:'No exact match.', suggestions:'Matching words', lookupError:'Couldn’t load the word list. Please try again.',
    aboutText:'Wortivo combines Hunspell with additional German, Russian and English word lists. You can look up words of any length.',
    aboutLimit:'Five-letter guesses include uncommon forms and some proper names. Answers come from a selection of familiar words.',
    privacyTitle:'Your game stays on your device.', privacy:'Progress and statistics are saved in your browser. Wortivo by Fabian L. uses no ads, analytics trackers or game accounts. The host may process data needed to deliver the site.',
    sources:'Sources & licenses', words:'accepted words', answers:'possible answers',
    example:'CRISP', boardRow:n=>`Guess ${n}`, home:'Wortivo by Fabian L. home',
    ranks:['Beginner','Word Finder','Word Spotter','Word Pro','Word Master','Word Expert','Word Artist','Word Legend'],
    rankLabel:(level,name)=>`Rank ${level} · ${name}`, xpProgress:'XP towards the next rank',
    streakLabel:(count, formatted)=>`${formatted} consecutive ${count === 1 ? 'win' : 'wins'}`,
    chartPeriods:{today:'Today',week:'7 days',year:'1 year'}, chartPeriodLabel:'Time range', allStats:'All languages · all rounds',
  }
};

let canSave = true;
const isRecord = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
function readState(fallback = {}) {
  let raw;
  try { raw = localStorage.getItem(KEY); } catch { canSave = false; }
  let saved = fallback;
  if (raw) {
    try { saved = JSON.parse(raw); } catch { /* Recover with the current in-memory state. */ }
  }
  if (!isRecord(saved)) saved = {};
  for (const field of ['games','free','history']) if (!isRecord(saved[field])) saved[field] = {};
  return saved;
}
let state = readState();
let lang = languages.includes(state.lang) ? state.lang : 'de';
let game = null, gameKey = '', data = null, loading = true, loadSequence = 0, toastTimer, lastFocus;
let displayedLanguage, displayedXp;
const dictionaries = new Map();
const retryDownloads = new Set();
const t = () => copy[lang];
const done = () => game && (game.guesses.includes(game.answer) || game.guesses.length >= 6);
const won = () => game && game.guesses.includes(game.answer);
const design = {
  de:['Hintergrund','Rangübersicht','Aufgestiegen!','Weitere Legendenstufe alle',['Klassisch','Wald','Lagune','Abendrot','Lavendel','Papier','Berge','Strand','Altstadt','Weizenfeld','Mischwald','Blütenfeld','Burg','Segelschiff']],
  en:['Background','Ranks','Rank up!','New legend level every',['Classic','Forest','Lagoon','Sunset','Lavender','Paper','Mountains','Beach','Old town','Wheat field','Mixed forest','Wildflowers','Castle','Sailboat']],
  ru:['Фон','Ранги','Новый ранг!','Новый уровень легенды каждые',['Классика','Лес','Лагуна','Закат','Лаванда','Бумага','Горы','Пляж','Старый город','Пшеничное поле','Смешанный лес','Ромашки','Замок','Парусник']]
};
const themes = ['classic','forest','lagoon','sunset','lavender','paper','alps','beach','city','wheat','grove','white','castle','ocean'];
function setTheme(key) {
  document.body.dataset.theme = key;
  document.body.toggleAttribute('data-painted', ['alps','beach','city','wheat','grove','white','castle','ocean'].includes(key));
}
const themeKey = KEY + ':theme';
try {
  const saved = localStorage.getItem(themeKey);
  if (themes.includes(saved)) setTheme(saved);
} catch { /* Use default. */ }

function crest(rank) {
  const tier = Math.min(rank,7);
  const color = ['#b36a40','#71869d','#d78a08','#129368','#2172d2','#973fcc','#009cba','#5433b8'][tier];
  const trim = tier === 7 ? '#ffc848' : color;
  return `<svg class="crest" viewBox="0 0 64 64" aria-hidden="true" style="color:${color}">
    ${tier >= 4 ? '<path fill="'+trim+'" d="M20 24 0 15l4 14 12 5-10-1 6 9 12 2Zm24 0 20-9-4 14-12 5 10-1-6 9-12 2Z"/>' : ''}
    <path fill="currentColor" stroke="${trim}" stroke-width="3" d="M32 6 54 15 51 42 32 59 13 42 10 15Z"/>
    <path fill="#142440" opacity=".52" d="M32 6v53L13 42 10 15Z"/>
    <path fill="none" stroke="white" opacity=".8" stroke-width="2" d="M32 10 50 18 47 40 32 54 17 40 14 18Z"/>
    <path fill="white" d="M16 28 24 20H40L48 28 32 47Z"/>
    <path fill="currentColor" opacity=".55" d="M16 28H48L32 47Z"/>
    <path fill="white" opacity=".83" d="M25 28 32 20 39 28 32 47Z"/>
    <path fill="currentColor" opacity=".7" d="M39 28H48L32 47Z"/>
    ${tier >= 6 ? '<path fill="'+trim+'" stroke="#fff" d="M19 3 27 9 32 1 37 9 45 3 42 15H22Z"/>' : ''}
  </svg>`;
}
const rankName = i => t().rankLabel(i+1,t().ranks[Math.min(i,7)]);
function openRanks() {
  const total = totalXp(state.games);
  const {rank,current,target} = rankProgress(total);
  const fmt = n => new Intl.NumberFormat(lang).format(n);
  const thresholds = [...RANK_THRESHOLDS];
  while (thresholds.length <= rank+1) thresholds.push(thresholds.at(-1)+LEGEND_STEP);
  openModal(`<h2 id="modal-title">${design[lang][1]}</h2>
    <p>${fmt(total)} XP · +${fmt(target-current)} XP → ${rankName(rank+1)}</p>
    <ol class="ranks">${thresholds.map((xp,i)=>`<li aria-current="${i===rank}" style="--i:${Math.min(i,8)}">
      ${crest(i)}<strong>${rankName(i)}</strong><span>${fmt(xp)} XP</span></li>`).join('')}</ol>
    <small>${design[lang][3]} ${fmt(LEGEND_STEP)} XP.</small>`);
  if (rank >= 7) $('modal-content').querySelector('[aria-current=true]').scrollIntoView({block:'nearest'});
}
function openThemes() {
  openModal(`<h2 id="modal-title">${design[lang][0]}</h2><div class="themes">${themes.map((key,i)=>`
    <button data-theme="${key}" aria-pressed="${key===(document.body.dataset.theme || 'classic')}"><span></span>${design[lang][4][i]}</button>`).join('')}</div>`);
}
$('theme-button').addEventListener('click',openThemes);
$('game-xp').addEventListener('click',e=>{ if(e.target.closest('[data-rank]')) openRanks(); });
const streakFlame = id => `<span id="${id}" class="streak-flame">
  <span class="flame-art" aria-hidden="true">
    <svg class="streak-fire" viewBox="0 0 48 56" fill="none">
      <defs>
        <linearGradient id="${id}-heat" x1=".2" y1="0" x2=".6" y2="1">
          <stop stop-color="#ffb02e"/><stop offset=".43" stop-color="#ff7622"/><stop offset="1" stop-color="#e83e17"/>
        </linearGradient>
        <linearGradient id="${id}-ember" x1=".7" y1=".1" x2=".3" y2=".9">
          <stop stop-color="#fff199"/><stop offset="1" stop-color="#ffab23"/>
        </linearGradient>
      </defs>
      <path class="fire-outer" fill="url(#${id}-heat)" d="M22 1c1 12-11 13-12 25-2-2-3-5-3-8C-5 36 6 54 24 54c15 0 26-14 19-30-1-3-3-6-6-8 1 4-1 8-4 10C36 15 30 6 22 1Z"/>
      <path class="fire-inner" fill="url(#${id}-ember)" d="M25 15c2 10-10 13-8 23-3-2-4-5-4-7-6 10 1 21 11 21 12 0 18-13 9-24 0 3-1 5-3 6 2-8-3-15-5-19Z"/>
      <path class="fire-core" fill="#fff9cf" d="M24 50c-6 0-8-5-5-12 0 2 1 3 2 3-1-4 4-6 4-11 7 11 7 20-1 20Z"/>
    </svg>
    ${id === 'result-streak' ? `<span class="embers">${'<i></i>'.repeat(6)}</span>` : ''}
  </span>
  <span class="streak-count" aria-hidden="true"></span>
  ${id === 'result-streak' ? `<small aria-hidden="true">${t().streak}</small>` : ''}
  <span class="sr-only" data-streak-label></span></span>`;
const xpBar = (withStreak = false) => `<div class="xp-heading"><button class="rank-link" data-rank aria-haspopup="dialog"></button><span class="xp-metrics">
  ${withStreak ? streakFlame('game-streak') : ''}
  <span data-xp-value><span class="xp-current"></span><span class="xp-target"></span> XP</span></span></div>
  <div class="xp-track" role="progressbar" aria-valuemin="0"><span class="xp-fill" aria-hidden="true"></span></div>`;
$('game-xp').innerHTML = xpBar(true);

function progressRenderer(panel) {
  const number = new Intl.NumberFormat(lang);
  const title = panel.querySelector('[data-rank]');
  const count = panel.querySelector('.xp-current');
  const goal = panel.querySelector('.xp-target');
  const track = panel.querySelector('[role="progressbar"]');
  track.setAttribute('aria-label', t().xpProgress);
  let lastRank, lastValue, lastCharge;
  return ({rank, current, target}) => {
    const value = Math.floor(current / XP_STEP) * XP_STEP;
    if (rank !== lastRank) {
      const [level, name] = rankName(rank).split(' · ');
      title.innerHTML = crest(rank) + `<span>${level}<span class="rank-name"> · ${name}</span></span>`;
      title.title = design[lang][1];
      title.setAttribute('aria-label', rankName(rank));
      if (lastRank !== undefined) {
        title.classList.add('promoted');
        panel.querySelector('.promotion')?.removeAttribute('hidden');
      }
      goal.textContent = ' / ' + number.format(target);
      if (panel.id === 'result-xp') count.style.minInlineSize = number.format(target).length + 'ch';
      track.setAttribute('aria-valuemax', target);
      track.style.setProperty('--before', current / target);
      lastRank = rank;
    }
    if (lastValue !== value) {
      count.textContent = number.format(value);
      track.setAttribute('aria-valuenow', value);
      lastValue = value;
    }
    const charge = current / target;
    if (charge !== lastCharge) {
      track.style.setProperty('--charge', charge);
      lastCharge = charge;
    }
  };
}

function showStreak(flame, streak) {
  const count = new Intl.NumberFormat(lang).format(streak);
  const label = t().streakLabel(streak, count);
  flame.querySelector('.streak-count').textContent = streak;
  flame.querySelector('[data-streak-label]').textContent = label;
  flame.title = label;
  flame.classList.toggle('is-active', streak > 0 || flame.classList.contains('streak-celebrate'));
  flame.classList.toggle('has-many-digits', streak >= 100);
}
function showGameProgress() {
  const {streak} = roundStats(state.games, lang);
  showStreak($('game-streak'), streak);
  const total = totalXp(state.games);
  if (displayedXp?.lang === lang && displayedXp.total === total) return;
  progressRenderer($('game-xp'))(rankProgress(total));
  displayedXp = {lang, total};
}

function writeState(value) {
  if (!canSave) return;
  try {
    const serialized = JSON.stringify(value);
    if (localStorage.getItem(KEY) !== serialized) localStorage.setItem(KEY, serialized);
  }
  catch { canSave = false; }
}
function saveInput() {
  if (!canSave || state.free[lang] !== gameKey) return;
  const {input, startedAt, guesses} = game;
  try { localStorage.setItem(draftKey(gameKey), JSON.stringify({input, startedAt, afterGuess:guesses.length})); }
  catch { canSave = false; }
}
function discardInput(key) {
  try { localStorage.removeItem(draftKey(key)); } catch { /* Storage may be disabled. */ }
}
function withStateLock(callback) {
  return navigator.locks ? navigator.locks.request(KEY, callback) : callback();
}
// Each tab keeps its last uncommitted action across navigation. A stale
// tab cannot acknowledge or apply a guess to another tab's next puzzle.
const actionKey = language => `${KEY}:pending:${language}`;
function rememberAction(action) {
  if (!canSave) return;
  const entry = JSON.stringify({key:gameKey, ...action});
  try { sessionStorage.setItem(actionKey(lang), entry); return entry; }
  catch { /* The regular local save can still succeed. */ }
}
function pendingAction(language) {
  try { return sessionStorage.getItem(actionKey(language)); } catch { return null; }
}
function forgetAction(language, entry) {
  if (!canSave || !entry || pendingAction(language) !== entry) return;
  try { sessionStorage.removeItem(actionKey(language)); } catch { /* Recovery is idempotent. */ }
}
function saveGame() {
  const key = gameKey;
  const round = {...game, guesses:[...game.guesses]};
  const entry = rememberAction({round});
  return withStateLock(() => {
    if (!canSave) {
      state.games[key] = round;
      return null;
    }
    const updated = readState(state);
    const merged = reconcileRound(updated.games[key], round);
    if (merged === round) {
      updated.games[key] = round;
      writeState(updated);
      if (round.completed) discardInput(key);
    }
    state = updated;
    forgetAction(round.lang, entry);
    return merged === round ? null : merged;
  });
}
function toast(message, duration = 2500) {
  clearTimeout(toastTimer); $('toast').textContent = message; $('toast').hidden = false;
  toastTimer = setTimeout(()=>{$('toast').hidden = true;}, duration);
}
function dismissToast() {
  clearTimeout(toastTimer);
  $('toast').hidden = true;
}
function announce(message) { $('announcer').textContent = ''; requestAnimationFrame(()=>{$('announcer').textContent = message;}); }
const escape = text => String(text).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function translate() {
  const c=t(); document.documentElement.lang=lang;
  $('theme-button').title = design[lang][0];
  $('theme-button').setAttribute('aria-label',design[lang][0]);
  displayedLanguage = lang;
  document.querySelector('.brand').setAttribute('aria-label', c.home);
  for(const [id,value] of Object.entries({'retry':c.retry,'error-text':c.error})) $(id).textContent=value;
  for(const [id,label] of [['help-button',c.help],['stats-button',c.stats],['close-modal',c.close],['board',c.board],['keyboard',c.keyboard]]) {$(id).setAttribute('aria-label',label); if(id.endsWith('button')) $(id).title=label;}
  const languageLabel = $('language-button').querySelector('span');
  const languageOptions = $('language-options');
  languageOptions.setAttribute('aria-label', c.language);
  for (const option of languageOptions.querySelectorAll('button')) {
    const active = option.dataset.lang === lang;
    option.setAttribute('aria-pressed', String(active));
    if (active) {
      languageLabel.textContent = option.textContent;
      languageLabel.lang = lang;
      $('language-button').querySelector('b').textContent = lang.toUpperCase();
    }
  }
  $('language-button').setAttribute('aria-label', c.language + ' · ' + languageLabel.textContent);
  buildKeyboard();
}
function buildKeyboard() {
  const [top, middle, bottom] = keyboardRows[lang];
  const rows = [top, middle, ['Backspace', ...bottom, 'Enter']];
  $('keyboard').replaceChildren();
  rows.forEach(row=>{
    const el=document.createElement('div'); el.className='key-row';
    for(const key of row) {
      const b=document.createElement('button'); b.type='button'; b.className='key'; b.dataset.key=key;
      if(key==='Enter') {b.textContent=t().enter; b.classList.add('wide'); b.setAttribute('aria-label',t().enter);}
      else if(key==='Backspace') {b.classList.add('wide'); b.setAttribute('aria-label',t().delete); b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M9 5h12v14H9l-7-7z"/><path d="m12 9 6 6m-6 0 6-6"/></svg>';}
      else {b.textContent=key; b.setAttribute('aria-label',key);}
      el.append(b);
    }
    $('keyboard').append(el);
  });
}
function render() {
  const board=$('board'); board.replaceChildren();
  const guesses=game?.guesses || [], input=game?.input || '';
  for(let r=0;r<6;r++) {
    const row=document.createElement('div'); row.className='board-row'; row.setAttribute('role','group'); row.setAttribute('aria-label',t().boardRow(r+1));
    const guess=guesses[r], score=guess?scoreGuess(guess,game.answer):null;
    for(let i=0;i<5;i++) {
      const cell=document.createElement('div'), letter=guess?.[i] || (r===guesses.length?input[i]:'') || '';
      cell.className='tile'; cell.textContent=letter;
      if(score) cell.classList.add(score[i]);
      cell.setAttribute('aria-label',letter ? `${letter}${score?': '+t().state[score[i]]:''}`:t().state.empty);
      row.append(cell);
    }
    board.append(row);
  }
  renderControls();
  renderInput();
  showGameProgress();
}
function renderControls() {
  const guesses=game?.guesses || [];
  const keys=game?keyboardStates(guesses,game.answer):{};
  const finished = done();
  const c = t();
  document.querySelectorAll('[data-key]').forEach(b=>{
    b.classList.remove('correct','present','absent');
    const value=keys[b.dataset.key];
    if(value) b.classList.add(value);
    if(b.dataset.key.length===1) b.setAttribute('aria-label', value ? `${b.dataset.key}: ${t().state[value]}` : b.dataset.key);
    b.disabled=loading || !game || finished;
  });
}
function renderInput(animateAt = -1) {
  if(!game || done()) return;
  const row=$('board').children[game.guesses.length];
  [...row.children].forEach((cell,i)=>{
    const letter=game.input[i]||'';
    cell.classList.toggle('cursor', i === game.input.length);
    if (cell.textContent === letter) return;
    if (i === animateAt && letter) {
      const entered = document.createElement('span');
      entered.className = 'letter-enter';
      entered.textContent = letter;
      cell.replaceChildren(entered);
    } else {
      cell.textContent=letter;
    }
    cell.setAttribute('aria-label',letter||t().state.empty);
  });
}
async function loadDictionary(which) {
  if(!dictionaries.has(which)) dictionaries.set(which,(async()=>{
    // The content hash changes with every build. Reuse this exact release
    // across repeated reloads without fetching the same word list each time.
    const cache = retryDownloads.delete(which) ? 'reload' : releaseQuery ? 'force-cache' : 'default';
    const response=await fetch(`./data/${which}.json${releaseQuery}`, {cache});
    if(!response.ok) throw new Error('Dictionary load failed');
    const value=await response.json();
    if(!Array.isArray(value.words)||!Array.isArray(value.answers)||value.words.length<1000||value.answers.length<200) throw new Error('Dictionary incomplete');
    return {...value,allowed:new Set(value.words),retired:new Set(value.retiredAnswers)};
  })().catch(error=>{
    dictionaries.delete(which);
    retryDownloads.add(which);
    throw error;
  }));
  return dictionaries.get(which);
}
function resumeInput(round, key) {
  if (typeof round.input !== 'string' || !new RegExp(`^[${alphabets[lang]}]{0,5}$`).test(round.input)) round.input = '';
  if (round.completed || !canSave) return;
  try { restoreInput(round, JSON.parse(localStorage.getItem(draftKey(key)))); }
  catch { /* Resume from the saved round if its draft is unavailable. */ }
}
function selectGame(newFree, sequence) {
  const select = () => {
    if (sequence !== loadSequence) return;
    state = canSave ? readState(state) : state;
    prepareOpening(state, incomingInvite, starterLists);
    const previousKey = state.free[lang];
    const entry = canSave && pendingAction(lang);
    let confirmed = false;
    if (entry && previousKey) {
      let action;
      try { action = JSON.parse(entry); } catch { /* Ignore malformed session data. */ }
      const saved = state.games[previousKey];
      if (saved && action?.key === previousKey) {
        state.games[previousKey] = recoverSubmission(saved, action.round, data.allowed);
        confirmed = action.confirmed === true && Boolean(saved.completed);
      }
    }
    // Two tabs may be acknowledging the same result. The second tap must
    // resume the round already opened in the other tab, not skip its word.
    const selected = getPuzzle(state, {...data, lang, next:confirmed || (newFree && previousKey === gameKey)});
    gameKey = selected.key;
    game = selected.game;
    if (previousKey && previousKey !== gameKey) discardInput(previousKey);
    if (game) {
      const winning = game.guesses.indexOf(game.answer);
      if (winning >= 0) game.guesses = game.guesses.slice(0, winning+1);
      resumeInput(game, gameKey);
    }
    state.lang = lang;
    delete state.mode;
    writeState(state);
    forgetAction(lang, entry);
    if (game?.completed) discardInput(gameKey);
  };
  // Tabs sharing this browser should allocate free puzzles from the same history.
  return withStateLock(select);
}
async function start(newFree=false) {
  const seq=++loadSequence;
  pendingReveal = undefined;
  resultImage = undefined;
  const languageChanged=lang!==displayedLanguage;
  loading=true;
  $('load-error').hidden=true;
  $('word-pool-empty').hidden=true;
  dismissToast();
  $('announcer').textContent='';
  if (languageChanged) {
    const key = state.free[lang];
    const saved = state.games[key];
    // Paint an existing board immediately instead of flashing six empty
    // rows on every reload. Input stays disabled until dictionary validation.
    const valid = word => typeof word === 'string' && new RegExp(`^[${alphabets[lang]}]{5}$`).test(word);
    game = saved?.lang === lang && valid(saved.answer) && Array.isArray(saved.guesses) &&
      saved.guesses.length <= 6 && saved.guesses.every(valid) ? {...saved} : null;
    if (game) resumeInput(game, key);
    data=null;
    translate();
    render();
  }
  try {
    const loaded=await loadDictionary(lang);
    if(seq!==loadSequence) return;
    data=loaded;
    await selectGame(newFree, seq);
    if(seq!==loadSequence) return;
    const hash = startInviteHash(state.opening);
    if (location.hash !== hash) {
      try { history.replaceState(history.state, '', hash); }
      catch { /* Some browsers limit rapid history updates. The game still works. */ }
    }
    $('modal-content').querySelector('[data-action="copy-link"]')?.removeAttribute('disabled');
    loading=false;render();
    if (!game) {
      $('word-pool-empty').textContent=t().exhausted;
      $('word-pool-empty').hidden=false;
    }
    if (done() && !$('modal').open) openResult();
    if(!canSave) toast(t().storage,5500);
  } catch(error) {
    if(seq!==loadSequence) return;
    $('load-error').hidden=false;
  }
}
function keyInput(key) {
  let newLetter = -1;
  if(key==='Backspace') game.input=game.input.slice(0,-1);
  else {
    const letter=normalize(key,lang), regex=new RegExp(`^[${alphabets[lang]}]$`);
    if(!regex.test(letter) || game.input.length>=5) return;
    game.startedAt ??= Date.now();
    newLetter=game.input.length;
    game.input+=letter;
  }
  dismissToast();
  saveInput();renderInput(newLetter);
}
function reject(message) {
  toast(message);
  const row = $('board').children[game.guesses.length];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    row.animate([0,-4,3,-2,0].map(x => ({transform:`translateX(${x}px)`})), {duration:220});
  }
}
async function submit() {
  const guess=game.input;
  const submittedRow=$('board').children[game.guesses.length];
  const error=submitGuess(game,data.allowed);
  if(error) {if(error!=='finished') reject(t()[error]);return;}
  dismissToast();
  const finishedHere = done();
  // A dialog's close event runs asynchronously. A player can close Help
  // and solve the puzzle in the same frame, before the save has finished.
  if (finishedHere) {
    pendingReveal = {game, ready:false};
    prepareResultImage();
  }
  const marks=scoreGuess(guess,game.answer);
  const feedback=marks.map((mark,i)=>`${guess[i]}: ${t().state[mark]}`).join(', ');
  const saved = saveGame();
  // Keep the submitted tiles mounted so CSS can fade just their colors.
  [...submittedRow.children].forEach((tile, index)=>{
    tile.textContent=guess[index];
    tile.className=`tile scored ${marks[index]}`;
    tile.style.setProperty('--order', index);
    tile.setAttribute('aria-label',`${guess[index]}: ${t().state[marks[index]]}`);
  });
  renderInput();
  renderControls();
  announce(feedback);
  const submittedGame=game;
  const synchronized=await saved;
  if (game!==submittedGame) return;
  if (synchronized) {
    game=synchronized;
    render();
  }
  if (!done() || (!finishedHere && !synchronized)) return;
  showGameProgress();
  refreshOpenStatistics();
  const finishedGame=game;
  const feedbackAnimation = submittedRow.lastElementChild.getAnimations()
    .find(animation => animation.animationName === 'score');
  if (feedbackAnimation) await feedbackAnimation.finished.catch(() => {});
  if (game !== finishedGame) return;
  if (pendingReveal?.game === game) pendingReveal.ready = true;
  if (!$('modal').open) openResult();
}
async function newGame() {
  if(loading) return;
  await start(true);
  if (game) $('board').focus({preventScroll:true});
}
function stopEffects() {
  stopLookup?.();
  stopLookup = undefined;
  stopReward?.();
  stopReward = undefined;
}
function openModal(html) {
  stopEffects();
  const modal = $('modal');
  const content = $('modal-content');
  const toolbar = modal.querySelector('.modal-toolbar');
  modal.returnValue = '';
  const active = document.activeElement;
  if (!modal.contains(active)) lastFocus = active;
  toolbar.querySelector('h2')?.remove();
  content.innerHTML = html;
  const title = content.querySelector(':scope > h2');
  if (title) toolbar.prepend(title);
  if (!modal.open) modal.showModal();
  content.scrollTop = 0;
  ($('win-reveal') || $('confirm-result') || $('close-modal')).focus({preventScroll:true});
}
function openHelp() {
  const c=t(), example=c.example;
  const marks = ['correct','present','absent'];
  openModal(`<h2 id="modal-title">${c.help}</h2><p>${c.helpText}</p><p>${c.helpInput}</p>
    <div class="example" aria-hidden="true">${[...example].map((letter,i)=>`<span class="tile ${marks[i] ?? ''}">${letter}</span>`).join('')}</div>
    <ul class="rules" aria-label="${c.legend}">${marks.map(mark=>`<li class="rule"><i class="${mark}" aria-hidden="true"></i>${c[mark]}</li>`).join('')}</ul>
    <div class="modal-actions"><button class="primary" data-action="close">${c.back}</button>
    <button class="secondary dictionary-link" data-action="dictionary">${c.dictionary}</button>
    <button class="primary" data-action="invite">${c.invite}</button>
    <button class="secondary" data-action="copy-link" ${state.opening ? '' : 'disabled'}>${c.copyLink}</button>
    <button class="secondary" data-action="about">${c.about}</button></div><div id="share-fallback"></div>`);
}
function renderXpChart() {
  const c = t();
  const now = new Date();
  const range = xpRange(chartPeriod, now);
  const plot = plotXp(xpHistory(state.games, now, range), range);
  const number = new Intl.NumberFormat(lang);
  const date = new Intl.DateTimeFormat(lang, {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
  const first = date.format(plot.firstDate), last = date.format(plot.lastDate);
  const total = number.format(plot.total);
  const labels = range.intraday ? ['00:00','12:00','24:00'] : [first,last];
  return `<div class="xp-history-heading"><strong>${total} XP</strong></div>
    <figure class="xp-chart" role="img" aria-label="${escape(`${c.chartPeriods[chartPeriod]}. ${c.xpAxis(total, first, last)}`)}">
      <div class="xp-axis-y" aria-hidden="true"><span>${number.format(plot.ceiling)}</span><span>${number.format(plot.ceiling / 2)}</span><span>0</span></div>
      <svg viewBox="0 0 300 112" preserveAspectRatio="none" aria-hidden="true">
        <path class="xp-chart-grid" d="M8 6 H292 M8 56 H292 M8 106 H292"/>
        <path class="xp-chart-area" d="${plot.area}"/>
        <path class="xp-chart-line" d="${plot.path}"/>
        <circle class="xp-chart-point" cx="${plot.endX}" cy="${plot.endY}" r="3.5"/>
      </svg>
      <div class="xp-axis-x" aria-hidden="true">${labels.map(label=>`<span>${label}</span>`).join('')}</div>
    </figure>`;
}
function displayRate(value) {
  return value === null ? '–' : new Intl.NumberFormat(lang,{style:'percent'}).format(value / 100);
}
function statisticsContent() {
  const c = t();
  const stats = roundStats(state.games);
  const number = new Intl.NumberFormat(lang);
  return `<dl class="stats-summary">
      <div><dt class="stat-label">${c.played}</dt><dd class="stat-value">${number.format(stats.played)}</dd></div>
      <div class="stat-win"><dt class="stat-label">${c.winRate}</dt><dd class="stat-value">${displayRate(stats.winRate)}</dd></div>
      <div class="stat-loss"><dt class="stat-label">${c.lossRate}</dt><dd class="stat-value">${displayRate(stats.lossRate)}</dd></div>
    </dl>
    ${!canSave?`<p class="saved-note">${c.storage}</p>`:''}`;
}
function statisticsDistribution() {
  const c = t();
  const stats = roundStats(state.games);
  const number = new Intl.NumberFormat(lang);
  const largest = Math.max(1, ...stats.distribution);
  return stats.played ? `<h3>${c.distribution}</h3><div class="distribution">${stats.distribution.map((count,i) =>
      `<div class="distribution-row"><span>${i+1}</span><div class="bar ${count?'nonzero':''}" style="width:${Math.max(count/largest*90,8)}%">${number.format(count)}</div></div>`).join('')}</div>` : `<p class="empty-stats">${c.empty}</p>`;
}
function openStats() {
  if (canSave) state = readState(state);
  const c = t();
  openModal(`<h2 id="modal-title">${c.stats}</h2><p>${c.allStats}</p>
    <div id="statistics-content">${statisticsContent()}</div>
    <section class="xp-history" aria-labelledby="xp-chart-title"><h3 id="xp-chart-title">${c.xpChart}</h3>
      <div class="chart-periods" role="group" aria-label="${c.chartPeriodLabel}">${Object.entries(c.chartPeriods).map(([period,label])=>
        `<button type="button" data-action="chart-period" data-period="${period}" aria-pressed="${period === chartPeriod}">${label}</button>`).join('')}</div>
      <div id="statistics-chart">${renderXpChart()}</div>
    </section>
    <div id="statistics-distribution">${statisticsDistribution()}</div>`);
}
function refreshOpenStatistics() {
  if (!$('modal').open) return;
  const statistics = $('statistics-content');
  if (!statistics) return;
  statistics.innerHTML = statisticsContent();
  $('statistics-chart').innerHTML = renderXpChart();
  $('statistics-distribution').innerHTML = statisticsDistribution();
}
// Only request the illustration once the round has ended. Its download
// overlaps the last tile reveal and never delays the result or OK button.
function prepareResultImage() {
  if (!won()) return;
  const symbol = data?.symbols?.[game.answer];
  if (!symbol) return;
  if (resultImage?.symbol === symbol) return resultImage;
  const image = new Image();
  image.alt = '';
  image.width = image.height = 64;
  image.src = `./symbols/${symbolFile(symbol)}${releaseQuery}`;
  resultImage = {symbol, image};
  return resultImage;
}
function mountResultImage({symbol, image}) {
  const box = $('word-picture');
  // A native glyph keeps the reveal instant, also on an interrupted download.
  box.textContent = symbol.split(' ')[0];
  const draw = () => {
    if (box.isConnected && image.naturalWidth) box.replaceChildren(image);
  };
  if (image.complete) draw();
  else image.addEventListener('load', draw, {once:true});
}
function revealWin(art) {
  const round = game;
  const tiles = [...round.answer].map(letter => `<span class="tile correct">${escape(letter)}</span>`).join('');
  openModal(`<button id="win-reveal" type="button" aria-label="${escape(t().won + ' · ' + round.answer + ' · ' + t().nextResult)}">
    <span class="reveal-art" aria-hidden="true"><span id="word-picture"></span></span>
    <span id="modal-title" class="reveal-word">${tiles}</span>
  </button>`);
  const button = $('win-reveal');
  mountResultImage(art);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animation = button.animate(reduced ? [{opacity:1},{opacity:1}] : [
    {opacity:1}, {opacity:1, offset:.9}, {opacity:0}
  ], {duration:1800});
  function finish() {
    if (!button.isConnected || game !== round || !$('modal').open) return;
    animation.cancel();
    openResult(true);
  }
  button.addEventListener('click', finish, {once:true});
  animation.onfinish = finish;
}
function openResult(afterReveal = false) {
  if (!done()) return;
  const animate = afterReveal || pendingReveal?.game === game;
  if (!afterReveal && animate && !pendingReveal.ready) return;
  pendingReveal = undefined;
  const c = t(), isWon = won();
  const art = prepareResultImage();
  if (animate && !afterReveal && art && !document.hidden) return revealWin(art);
  const {streak} = roundStats(state.games, lang);
  const reward = earnedXp(game);
  const total = totalXp(state.games);
  const before = Math.max(0, total - reward);
  const promoted = rankProgress(total).rank > rankProgress(before).rank;
  const reveal = animate && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = reveal && reward > 0;
  const letters = [...game.answer].map(letter => `<span>${escape(letter)}</span>`).join('');
  openModal(`<article class="round-result ${isWon ? 'won' : 'lost'}${reveal ? ' fresh' : ''}">
    <div class="result-summary">
      <div class="result-heading">
        ${art ? '<span class="word-symbol" aria-hidden="true"><span id="word-picture"></span><i></i><i></i><i></i></span>' : ''}
        <div class="result-text"><h2 id="modal-title">${isWon ? c.won : c.lost}</h2>
          ${isWon ? `<p>${c.solved(game.guesses.length)}</p>` : ''}</div>
        ${streakFlame('result-streak')}
      </div>
      <p class="solution-label">${c.answer}</p>
      <div class="solution" aria-label="${escape(game.answer)}">${letters}</div>
    </div>
    ${reward ? `<div id="result-xp" class="xp-panel">
      <div class="reward-row">
        <strong class="xp-reward"><svg aria-hidden="true" viewBox="0 0 22 22" fill="currentColor"><path d="M9 2c.9 6.4 2.8 8.2 9 9-6.2.9-8.1 2.8-9 9-.8-6.2-2.7-8.1-9-9 6.3-.8 8.2-2.6 9-9ZM18 0c.4 2.7 1.3 3.6 4 4-2.7.4-3.6 1.3-4 4-.4-2.7-1.3-3.6-4-4 2.7-.4 3.6-1.3 4-4Z"/></svg>+${reward} XP</strong>
        <span class="promotion" ${promoted && !motion ? '' : 'hidden'}>${design[lang][2]}</span>
      </div>
      ${xpBar()}<span class="xp-flight" aria-hidden="true"></span>
    </div>` : ''}
    <div class="modal-actions result-actions">
      <button class="primary" data-action="close" id="confirm-result">OK</button>
      ${isWon ? `<button class="secondary" data-action="share">${c.share}</button>` : ''}
      <button class="secondary" data-action="stats">${c.stats}</button>
    </div>
    <div id="share-fallback"></div>
  </article>`);
  if (art) mountResultImage(art);
  const flame = $('result-streak');
  if (motion) flame.classList.add('streak-celebrate');
  showStreak(flame, motion ? Math.max(0, streak - 1) : streak);
  if (!reward) return;
  const panel = $('result-xp');
  const draw = progressRenderer(panel);
  if (!motion) return draw(rankProgress(total));
  stopReward = animateReward(panel, before, total, draw, celebrate => {
    showStreak(flame, streak);
    if (celebrate) flame.classList.add('streak-increment');
  });
}

async function openDictionary() {
  const c = t();
  const which = lang;
  const source = data ?? await loadDictionary(which).catch(() => null);
  if (!$('modal').open || lang !== which) return;
  if (!source) return toast(c.lookupError);
  const number = new Intl.NumberFormat(lang);
  openModal(`<h2 id="modal-title">${c.dictionary}</h2>
    <section class="lookup">
      <p>${languageNames[lang]} · ${number.format(source.entries)} ${c.entries}</p>
      <label class="lookup-field"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
        <input id="lookup-input" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="96" aria-label="${c.search}" placeholder="${c.search}"/>
      </label>
      <p role="status">${c.lookupHint}</p>
      <ul aria-label="${c.suggestions}"></ul>
    </section>
    <div class="modal-actions"><button class="secondary" data-action="help">${c.help}</button></div>`);
  stopLookup = bindLookup($('modal-content').querySelector('.lookup'), lang, source, c);
}

async function openAbout() {
  const c=t();
  const sources=[
    ['de','Deutsch','GPL-2.0 / GPL-3.0'],
    ['ru','Русский','BSD · Alexander I. Lebedev'],
    ['en','English (US)','MIT / BSD'],
    ['en-gb','English (UK)','MIT / BSD'],
  ].map(([code,name,license])=>`<span>${name}: <a href="./sources/${code}-license" target="_blank">${license}</a> · <a href="./sources/${code}-index.dic" download>dic</a> / <a href="./sources/${code}-index.aff" download>aff</a></span>`).join('');
  openModal(`<h2 id="modal-title">${c.about}</h2><p>${c.aboutText}</p>
    <button class="secondary" data-action="dictionary">${c.dictionary}</button>
    <table class="dictionary-table" hidden><tbody></tbody></table><p>${c.aboutLimit}</p>
    <h3>${c.privacyTitle}</h3><p>${c.privacy}</p><h3>${c.sources}</h3>
    <div class="source-links">${sources}
      <span><a href="./licenses/spielwoerter.txt" target="_blank">spielwoerter · CC0</a> · <a href="./licenses/russian-nouns.txt" target="_blank">Russian Nouns · MIT</a></span>
      <span><a href="./licenses/german-nouns.txt" target="_blank">German Nouns · Wiktionary · CC BY-SA 4.0</a> · <a href="./licenses/GPL-3.0.txt" target="_blank">GPL-3.0</a></span>
      <span><a href="./licenses/word-list.txt" target="_blank">word-list · MIT</a> · <a href="./data/NOTICE.txt" target="_blank">${c.sources}</a></span>
      <span>Twemoji © Twitter, Inc. &amp; contributors · <a href="./licenses/CC-BY-4.0.txt" target="_blank">CC BY 4.0</a></span>
      <span><a href="./licenses/GPL-2.0.txt" target="_blank">GPL-2.0</a> · nspell: <a href="./licenses/nspell.txt" target="_blank">MIT</a></span></div>
    <div class="modal-actions"><button class="secondary" data-action="help">${c.help}</button></div>`);
  const table = $('modal-content').querySelector('.dictionary-table');
  const metadata = await fetch(`./data/metadata.json${releaseQuery}`).then(response=>response.json()).catch(()=>({}));
  if (!table.isConnected || !$('modal').open) return;
  const number=new Intl.NumberFormat(lang);
  const rows=languages.filter(code=>metadata[code]).map(code=>`<tr><td lang="${code}">${languageNames[code]}</td><td>${number.format(metadata[code].words)} ${c.words}<br><small>${number.format(metadata[code].answers)} ${c.answers}</small></td></tr>`).join('');
  table.tBodies[0].innerHTML=rows;
  table.hidden=!rows;
}
async function share(button, linkOnly = false) {
  const url = new URL('./',location.href);
  if (button.dataset.action==='invite' && navigator.share) {
    try {
      await navigator.share({title:'Wortivo by Fabian L.',text:'Wortivo by Fabian L.',url:url.href});
      return;
    } catch (error) { if (error.name==='AbortError') return; }
  }
  if (button.dataset.action!=='invite' && state.opening) url.hash = startInviteHash(state.opening);
  const text = linkOnly ? url.href : `${shareText(game,lang)}\n\n${url.href}`;
  const c=t();
  const label = linkOnly ? c.copyLink : c.share;
  try {
    await navigator.clipboard.writeText(text);
    if (button.isConnected && $('modal').open) button.textContent=linkOnly ? c.linkCopied : c.copied;
  } catch {
    if (!button.isConnected || !$('modal').open) return;
    $('share-fallback').innerHTML=`${linkOnly ? '' : `<p>${c.copyFail}</p>`}<textarea class="share-text" aria-label="${label}" rows="${linkOnly ? 2 : 8}" readonly>${escape(text)}</textarea>`;
    $('share-fallback').querySelector('textarea').select();
  }
}

const languageButton = $('language-button');
const languageOptions = $('language-options');
function toggleLanguageOptions(open) {
  languageOptions.hidden = !open;
  languageButton.setAttribute('aria-expanded', String(open));
}
languageButton.addEventListener('click', () => toggleLanguageOptions(languageOptions.hidden));
languageOptions.addEventListener('click', event => {
  const option = event.target.closest('button[data-lang]');
  if (!option) return;
  toggleLanguageOptions(false);
  if (option.dataset.lang !== lang) {
    lang = option.dataset.lang;
    start();
  }
  $('board').focus({preventScroll:true});
});
document.querySelector('.language-picker').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) toggleLanguageOptions(false);
});
document.querySelector('.language-picker').addEventListener('keydown', event => {
  if (event.key !== 'Escape' || languageOptions.hidden) return;
  event.preventDefault();
  toggleLanguageOptions(false);
  languageButton.focus();
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.language-picker')) toggleLanguageOptions(false);
});
const acceptsInput = () => game && !loading && !done() && !$('modal').open;
const isGameLetter = key => key.length === 1 && new RegExp(`^[${alphabets[lang]}]$`).test(normalize(key, lang));

$('keyboard').addEventListener('click',event=>{
  const button = event.target.closest('[data-key]');
  if (!button || !acceptsInput()) return;
  if (event.detail > 0) $('board').focus({preventScroll:true});
  if (button.dataset.key === 'Enter') submit();
  else keyInput(button.dataset.key);
});
document.addEventListener('keydown',event=>{
  if (event.key === 'Enter' && event.repeat && $('modal').open) {
    event.preventDefault();
    return;
  }
  if (!languageOptions.hidden) return;
  if (!acceptsInput() || event.defaultPrevented || event.isComposing || event.metaKey) return;
  if ((event.ctrlKey || event.altKey) && !event.getModifierState('AltGraph')) return;
  if (event.target instanceof HTMLElement &&
      (event.target.isContentEditable || event.target.matches('input, textarea, select'))) return;
  if (event.key === 'Enter') {
    // Let Enter activate focused links and buttons, including letter buttons.
    if (event.target instanceof Element && event.target.closest('button, a[href]')) return;
    event.preventDefault();
    if (!event.repeat) submit();
  } else if (event.key === 'Backspace' || isGameLetter(event.key)) {
    event.preventDefault();
    // After using a toolbar button, Enter should submit the typed word.
    if (document.activeElement !== $('board')) $('board').focus({preventScroll:true});
    keyInput(event.key);
  }
});
$('help-button').addEventListener('click',openHelp);
$('stats-button').addEventListener('click',()=>openStats());
$('retry').addEventListener('click',()=>start());
$('close-modal').addEventListener('click',()=>$('modal').close());
$('modal').addEventListener('cancel', event => {
  if ($('win-reveal')) {
    event.preventDefault();
    $('win-reveal').click();
  } else if ($('confirm-result')) event.preventDefault();
});
$('modal').addEventListener('close',()=>{
  if ($('modal').open) return;
  stopEffects();
  const canRestore = lastFocus?.isConnected && !lastFocus.disabled && !lastFocus.closest('[hidden]');
  if (done()) return $('modal').returnValue === 'confirmed' ? newGame() : openResult();
  const target = canRestore ? lastFocus : $('board');
  target.focus({preventScroll:true});
});
$('modal').addEventListener('click',e=>{
  if(e.target===$('modal') && !$('confirm-result')) {const rect=$('modal').getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) $('modal').close();}
  if(e.target.closest('[data-rank]')) return openRanks();
  const choice=e.target.closest('button[data-theme]');
  if(choice) {
    setTheme(choice.dataset.theme);
    $('modal').close();
    for(const item of choice.parentElement.children) item.setAttribute('aria-pressed',String(item===choice));
    try { localStorage.setItem(themeKey,choice.dataset.theme); } catch { toast(t().storage); }
    return;
  }
  const button=e.target.closest('[data-action]');
  const action=button?.dataset.action;
  if (button?.id === 'confirm-result') {
    rememberAction({confirmed:true});
    return $('modal').close('confirmed');
  }
  if(action==='close') $('modal').close();
  if(action==='about') openAbout();
  if(action==='dictionary') openDictionary();
  if(action==='help') openHelp();
  if(action==='stats') openStats();
  if(action==='chart-period') {
    chartPeriod = button.dataset.period;
    for (const control of $('modal-content').querySelectorAll('[data-period]')) {
      control.setAttribute('aria-pressed',String(control === button));
    }
    $('statistics-chart').innerHTML = renderXpChart();
  }
  if(action==='share') share(button);
  if(action==='copy-link' || action==='invite') share(button,true);
});
window.addEventListener('pagehide', () => {
  stopReward?.();
  stopReward = undefined;
});
window.addEventListener('storage',e=>{
  if(e.key!==KEY || !e.newValue) return;
  try {
    const updated=JSON.parse(e.newValue);
    if (!isRecord(updated?.games)) return;
    state=updated;
    showGameProgress();
    refreshOpenStatistics();
    const fresh=state.games[gameKey];
    if(!game || !data || !fresh || fresh.answer!==game.answer || !Array.isArray(fresh.guesses)) return;
    if(fresh.guesses.length>game.guesses.length && fresh.guesses.length<=6 && fresh.guesses.every(word=>data.allowed.has(word))) {
      game=fresh;
      render();
      if (done() && !$('modal').open) openResult();
    }
  } catch {}
});
start();
