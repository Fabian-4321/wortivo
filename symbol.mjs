export function symbolFile(symbol) {
  const [glyph, drawing] = symbol.split(' ');
  if (drawing && /^[a-z][a-z-]+$/.test(drawing)) return `word-${drawing}.svg`;
  // Twemoji keeps the presentation selector only inside joined sequences.
  const codes = [...glyph].map(char => char.codePointAt(0).toString(16));
  return (codes.includes('200d') ? codes : codes.filter(code => code !== 'fe0f')).join('-') + '.svg';
}
