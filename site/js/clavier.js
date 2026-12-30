const el = (n, a = {}) => Object.assign(document.createElement(n), a.className === undefined ? {} : { className: a.className });
// Clavier réduit à l'étendue utile
export function piano([de, a], jouer) {
  const h = el('div', { className: 'piano' }); h.setAttribute('role', 'group'); h.setAttribute('aria-label', 'Clavier'); const N = [1, 3, 6, 8, 10], blanches = []; for (let m = de; m <= a; m++) if (!N.includes(m % 12)) blanches.push(m); const l = 100 / blanches.length; let b = 0;
  for (let m = de; m <= a; m++) { const n = N.includes(m % 12), t = el('button', { className: n ? 'n' : 'b' }); t.dataset.midi = m; t.setAttribute('aria-label', 'Touche ' + ['Do', 'Do dièse', 'Ré', 'Mi bémol', 'Mi', 'Fa', 'Fa dièse', 'Sol', 'La bémol', 'La', 'Si bémol', 'Si'][m % 12] + (Math.floor(m / 12) - 1)); t.style.left = (n ? b * l - l * .31 : b * l) + '%'; t.style.width = (n ? l * .62 : l) + '%'; if (!n) b++; if (m === 60) t.append(el('i')); t.addEventListener('pointerdown', e => { e.preventDefault(); jouer(m); }); t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) jouer(m); } }); h.append(t); } return h;
}
