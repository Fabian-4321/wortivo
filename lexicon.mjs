import {normalize} from './core.mjs?v=e32b17cf7afd9dfc';

const version = new URL(import.meta.url).search;

// The initial files are sorted in code-unit order by the build, so even
// the largest Russian entry set takes only a few comparisons per letter.
export function prefixMatches(words, prefix, limit = 8) {
  let lo = 0, hi = words.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (words[mid] < prefix) lo = mid + 1;
    else hi = mid;
  }
  return words.slice(lo, lo + limit).filter(word => word.startsWith(prefix));
}

async function loadInitial(lang, initial, signal) {
  const name = initial.codePointAt(0).toString(16);
  const response = await fetch(`./lexicon/${lang}/${name}.gz${version}`, {signal});
  if (!response.ok) throw new Error('Missing dictionary section');
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some static hosts already set Content-Encoding for .gz files.
  const text = bytes[0] === 31 && bytes[1] === 139
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
    : new TextDecoder().decode(bytes);
  if (!text.startsWith(initial)) throw new Error('Invalid dictionary section');
  return text.split('\n');
}

export function bindLookup(container, lang, dictionary, copy) {
  const input = container.querySelector('input');
  const status = container.querySelector('[role=status]');
  const list = container.querySelector('ul');
  let active, request, controller, sequence = 0;
  function show(message, match = false) {
    status.textContent = message;
    status.classList.toggle('found', match);
  }
  async function search() {
    const id = ++sequence;
    const term = normalize(input.value.trim().replaceAll('’', "'"), lang);
    const initial = term[0];
    const accepted = dictionary.allowed.has(term);
    list.replaceChildren();
    if (!term) return show(copy.lookupHint);
    if (!dictionary.initials.includes(initial)) return show(copy.notFound);
    if (accepted) show(copy.playable, true);
    else show(copy.loading);
    try {
      if (initial !== active) {
        controller?.abort();
        active = initial;
        controller = new AbortController();
        request = loadInitial(lang, initial, controller.signal);
      }
      const words = await request;
      if (id !== sequence || !container.isConnected) return;
      const matches = prefixMatches(words, term);
      const exact = matches[0] === term;
      if (!accepted) {
        if (exact) show(copy.listed, true);
        else if (!matches.length || term.length === 5) show(copy.notFound);
        else show(copy.suggestions);
      }
      for (const word of matches) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = word;
        if (word === term) button.setAttribute('aria-current','true');
        if (dictionary.allowed.has(word)) {
          const label = document.createElement('small');
          label.textContent = copy.accepted;
          button.append(label);
        }
        button.addEventListener('click', () => {
          input.value = word;
          search();
        });
        item.append(button);
        list.append(item);
      }
    } catch {
      if (id !== sequence || !container.isConnected) return;
      active = undefined;
      if (!accepted) show(copy.lookupError);
    }
  }
  input.addEventListener('input', search);
  input.focus({preventScroll:true});
  return () => { sequence++; controller?.abort(); };
}
