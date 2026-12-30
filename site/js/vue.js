// Affichage de la partition (un SVG par système) et du clavier.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };

export class Vue {
  constructor(zone) {
    this.zone = zone; this.mode = 'defile'; this.svgs = [];
    this.obs = new IntersectionObserver(L => { for (const e of L) { const s = e.target, im = s._image; if (e.isIntersecting) { if (!im.getAttribute('href')) im.setAttribute('href', s._src); } else im.removeAttribute('href'); } }, { root: zone, rootMargin: '150% 150%' });
    new ResizeObserver(() => this.disposer()).observe(zone);
    for (const t of ['pointerdown', 'wheel', 'touchmove']) zone.addEventListener(t, () => { this.libreJusque = performance.now() + 2500; }, { passive: true });
    // Molette : fait défiler horizontalement la vue Défilé
    zone.addEventListener('wheel', e => { if (this.mode !== 'defile' || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || zone.scrollHeight > zone.clientHeight + 2) return; e.preventDefault(); zone.scrollLeft += e.deltaY * (e.deltaMode ? 30 : 1); }, { passive: false });
  }
  charger(p, urls) {
    this.p = p; this.obs.disconnect(); this.zone.replaceChildren(); this.piste = document.createElement('div'); this.piste.className = 'piste'; this.zone.append(this.piste);
    this.tetes = new Map(); this.allumees = new Set(); this.svgs = p.systemes.map((s, i) => {
      const v = el('svg', { viewBox: `0 ${-s.margeHaut} ${s.largeur} ${s.margeHaut + s.hauteur + s.margeBas}`, class: 'systeme', role: 'img', 'aria-label': `Système ${i + 1}` });
      el('rect', { x: 0, y: -s.margeHaut, width: s.largeur, height: s.margeHaut + s.hauteur + s.margeBas, fill: '#fff' }, v);
      v._zones = el('g', { class: 'zones' }, v); v._image = el('image', { x: 0, y: 0, width: s.largeur, height: s.hauteur }, v); v._src = urls[i];
      v._surl = el('g', { class: 'surlignage' }, v); v._noms = el('g', { class: 'noms', 'font-size': (1.45 * s.interligne).toFixed(1) }, v);
      v._doigts = el('g', { class: 'doigts', 'font-size': (1.3 * s.interligne).toFixed(1) }, v);
      v._marques = el('g', { class: 'marques' }, v); v._annot = el('g', { class: 'annot' }, v);
      v._curseur = el('line', { class: 'curseur', y1: s.portees[0][0] - 1.6 * s.interligne, y2: s.portees.at(-1)[1] + 1.6 * s.interligne, 'stroke-width': .32 * s.interligne, visibility: 'hidden' }, v);
      v._dessus = el('g', {}, v); v._i = i; this.piste.append(v); this.obs.observe(v); return v;
    });
    for (const n of p.notes) n._s = p.systemes[n.systeme];
    // Points de passage du curseur
    this.pts = p.systemes.map(() => []); const parM = p.mesures.map(() => []);
    for (const [t, s, x] of p.reperes) { const m = this.mesureA(t, s); if (m >= 0) parM[m].push([t, x]); }
    this.reperes = parM.map((L, i) => { const m = p.mesures[i], d = L.length ? L : [[m.debut, m.x0 + .5 * p.systemes[m.systeme].interligne]]; if (d[0][0] > m.debut + 1e-4) d.unshift([m.debut, Math.max(m.x0, d[0][1] - 3 * p.systemes[m.systeme].interligne)]); return d.filter((q, k) => !k || q[1] > d[k-1][1]); });
    this.nommer(); this.chiffrer(); this.etiqueter(); this.zone.scrollTo(0, 0);
  }
  // Noms ; une note corrigée est soulignée, une note supprimée devient une croix
  nommer() {
    const vus = new Set(); for (const v of this.svgs) v._noms.replaceChildren();
    for (const n of this.p.notes) { if (n.nx === undefined) continue; const k = [n.systeme, n.portee, n.nx, n.ny].join(); if (vus.has(k)) continue; vus.add(k); el('text', { x: n.nx, y: n.ny, class: `nom p${n.portee}${n.supprimee ? ' supprimee' : n.modifiee ? ' modifiee' : ''}` }, this.svgs[n.systeme]._noms).textContent = n.supprimee ? '×' : n.nom; }
  }
  // Résultat du jeu en mesure : notes manquées et décalées
  marquer(manquees = [], decalees = []) { for (const v of this.svgs) v._marques.replaceChildren(); for (const [L, c] of [[manquees, 'manquee'], [decalees, 'decalee']]) for (const n of L) { const u = this.p.systemes[n.systeme].interligne; el('ellipse', { cx: n.x, cy: n.y, rx: 1.15 * u, ry: .95 * u, class: c, 'stroke-width': .22 * u }, this.svgs[n.systeme]._marques); } }
  // Chiffres des doigts ; ceux déjà imprimés sur la page ne sont pas répétés
  chiffrer() {
    const vus = new Set(); this.chiffres = []; for (const v of this.svgs) v._doigts.replaceChildren();
    for (const n of this.p.notes) { if (n.nx === undefined) continue; const k = [n.systeme, n.portee, n.nx, n.ny].join(); if (vus.has(k)) continue; vus.add(k); if (!n.doigt || n.imprime && !n.corrige && !n.ecarte) continue; const e = el('text', { x: n.nx, y: this.avecNoms ? n.dy : n.ny }, this.svgs[n.systeme]._doigts); if (n.corrige) e.setAttribute('class', 'corrige'); e.textContent = n.doigt; this.chiffres.push([e, n]); }
  }
  // Noms et doigtés : ensemble, les chiffres passent au-delà des noms ; seuls, ils prennent leur place
  etiqueter(noms = this.avecNoms, doigts = this.avecDoigts) {
    this.avecNoms = noms; this.avecDoigts = doigts; this.zone.classList.toggle('sans-noms', !noms); this.zone.classList.toggle('sans-doigts', !doigts); if (!this.p) return;
    this.p.systemes.forEach((s, i) => { s.marges ??= [s.margeHaut, s.margeBas]; [s.margeHaut, s.margeBas] = noms && doigts ? s.margesDoigts : s.marges; const v = this.svgs[i], h = s.margeHaut + s.hauteur + s.margeBas; v.setAttribute('viewBox', `0 ${-s.margeHaut} ${s.largeur} ${h}`); v.firstChild.setAttribute('y', -s.margeHaut); v.firstChild.setAttribute('height', h); });
    for (const [e, n] of this.chiffres) e.setAttribute('y', noms ? n.dy : n.ny); this.disposer();
  }
  mesureA(t, s) { const M = this.p.mesures; let a = 0, z = M.length - 1; while (a < z) { const m = a + z + 1 >> 1; if (M[m].debut <= t + 1e-4) a = m; else z = m - 1; } if (s !== undefined && M[a].systeme !== s) return a && M[a-1].systeme === s ? a - 1 : -1; return a; }
  xA(t) { // système et abscisse à l'instant t
    const i = this.mesureA(t), m = this.p.mesures[i], R = this.reperes[i]; let k = 0; while (k + 1 < R.length && R[k+1][0] <= t + 1e-6) k++;
    const a = R[k], b = R[k+1] ?? [m.debut + m.duree, m.x1 - .6 * this.p.systemes[m.systeme].interligne], f = Math.min(1, Math.max(0, (t - a[0]) / Math.max(1e-6, b[0] - a[0])));
    return { s: m.systeme, x: a[1] + f * Math.max(0, b[1] - a[1]), m: i };
  }
  disposer() {
    if (!this.p) return; const S = this.p.systemes, W = this.zone.clientWidth, H = this.zone.clientHeight; this.zone.dataset.vue = this.mode; if (!W || !H) return;
    if (this.mode === 'defile') {
      const haut = Math.max(...S.map(s => (s.margeHaut + s.portees[0][0]) / s.interligne)), bas = Math.max(...S.map(s => (s.hauteur + s.margeBas - s.portees[0][0]) / s.interligne));
      const u = Math.min(19, Math.max((H - 14) / (haut + bas), H < 260 ? 5 : 6.5)); this.u = u; // u : pixels par interligne
      this.svgs.forEach((v, i) => { const s = S[i], k = u / s.interligne; v.style.width = s.largeur * k + 'px'; v.style.height = (s.margeHaut + s.hauteur + s.margeBas) * k + 'px'; v.style.marginTop = (Math.max(0, (H - 14 - (haut + bas) * u) / 2) + haut * u - (s.margeHaut + s.portees[0][0]) * k) + 'px'; });
    } else this.svgs.forEach((v, i) => { const s = S[i], w = Math.min(1100, W - 12); v.style.width = w + 'px'; v.style.height = w * (s.margeHaut + s.hauteur + s.margeBas) / s.largeur + 'px'; v.style.marginTop = ''; });
    if (this.dernier !== undefined) this.suivre(this.dernier, true);
  }
  changer(mode) { this.mode = mode; this.libreJusque = 0; this.disposer(); }
  curseur(t, voir = true) {
    this.dernier = t; const { s, x } = this.xA(t); if (this.sc !== undefined && this.sc !== s) this.svgs[this.sc]?._curseur.setAttribute('visibility', 'hidden');
    this.sc = s; const c = this.svgs[s]._curseur; c.setAttribute('x1', x); c.setAttribute('x2', x); c.setAttribute('visibility', voir ? 'visible' : 'hidden');
  }
  suivre(t, net) {
    if (!net && performance.now() < (this.libreJusque ?? 0)) return; const { s, x } = this.xA(t), v = this.svgs[s], S = this.p.systemes[s], z = this.zone, r = v.getBoundingClientRect(), o = z.getBoundingClientRect(), k = r.width / S.largeur;
    if (this.mode === 'defile') { const but = z.scrollLeft + r.left - o.left + x * k - z.clientWidth * .33, d = but - z.scrollLeft; z.scrollLeft = net || Math.abs(d) > 3 * z.clientWidth ? but : z.scrollLeft + d * .14; }
    else { const h = r.top - o.top, b = r.bottom - o.top; if (net ? h < 0 || b > z.clientHeight : h < -4 || b > z.clientHeight + 4) { const but = z.scrollTop + h - Math.max(6, Math.min(z.clientHeight * .12, (z.clientHeight - r.height) / 2)); net ? z.scrollTop = but : (z.scrollTo({ top: but, behavior: 'smooth' }), this.libreJusque = performance.now() + 700); } }
  }
  surligner(notes) {
    const L = new Set(notes); for (const n of this.allumees) if (!L.has(n)) { n._e?.remove(); n._e = null; this.allumees.delete(n); }
    for (const n of L) if (!this.allumees.has(n)) { const u = this.p.systemes[n.systeme].interligne; n._e = el('ellipse', { cx: n.x, cy: n.y, rx: 1.05 * u, ry: .85 * u, class: 'tete p' + n.portee }, this.svgs[n.systeme]._surl); this.allumees.add(n); }
  }
  bulle(n) { this._b?.remove(); this._b = null; if (!n) return; const u = n._s.interligne, t = n.nom + n.octave, w = (t.length * .95 + 1.2) * u, x = Math.min(Math.max(n.x, w / 2), n._s.largeur - w / 2), y = n.y - 3.1 * u < -n._s.margeHaut + u ? n.y + 3.1 * u : n.y - 3.1 * u, g = this._b = el('g', { class: 'bulle p' + n.portee }, this.svgs[n.systeme]._dessus); el('rect', { x: x - w / 2, y: y - 1.25 * u, width: w, height: 2.5 * u, rx: .5 * u }, g); el('text', { x, y, 'font-size': 1.7 * u }, g).textContent = t; }
  decompte(n, t) {
    if (n === this._dn) return; this._dn = n; this._d?.remove(); this._d = null; if (!n) return; const { s, x } = this.xA(t), S = this.p.systemes[s], u = S.interligne, r = 2.3 * u, y = Math.max(-S.margeHaut + r + 1, S.portees[0][0] - 4.6 * u);
    this._d = el('g', { class: 'decompte' }, this.svgs[s]._dessus); el('circle', { cx: x, cy: y, r }, this._d); el('text', { x, y, 'font-size': 2.7 * u }, this._d).textContent = n;
  }
  boucle(b) { for (const v of this.svgs) v._zones.replaceChildren(); if (!b) return; for (let i = b.a; i <= b.z; i++) { const m = this.p.mesures[i], S = this.p.systemes[m.systeme], y = S.portees[0][0] - 2 * S.interligne; el('rect', { x: m.x0, width: m.x1 - m.x0, y, height: S.portees.at(-1)[1] + 2 * S.interligne - y }, this.svgs[m.systeme]._zones); } }
  viser(ev) { // -> {note} si une tête est touchée, sinon {t}
    const v = ev.target.closest?.('svg.systeme'); if (!v) return null; const S = this.p.systemes[v._i], r = v.getBoundingClientRect(), k = S.largeur / r.width, x = (ev.clientX - r.left) * k, y = (ev.clientY - r.top) * k - S.margeHaut;
    const R = Math.max(.95 * S.interligne, 11 * k * (S.interligne / k < 9 ? .75 : .6)); let best = null; for (const n of this.p.notes) if (n.systeme === v._i) { const d = Math.hypot(n.x - x, (n.y - y) * 1.25); if (d < R && (!best || d < best.d - .01)) best = { d, note: n }; }
    let p = null; for (const [i, m] of this.p.mesures.entries()) if (m.systeme === v._i) { for (const [t, rx] of this.reperes[i]) { const d = Math.abs(rx - x) + (x < m.x0 || x > m.x1 ? 1e4 : 0); if (!p || d < p.d) p = { d, t }; } }
    return { note: best?.note, t: p?.t ?? 0 };
  }
}

export class Clavier {
  constructor(hote, surTouche) {
    this.k = new Map(); const NOIRES = [1, 3, 6, 8, 10]; let b = 0; const L = 100 / 52;
    for (let m = 21; m <= 108; m++) { const n = NOIRES.includes(m % 12), d = document.createElement('div'); d.className = 'touche ' + (n ? 'noire' : 'blanche'); d.dataset.midi = m; d.style.left = (n ? b * L - L * .31 : b * L) + '%'; d.style.width = (n ? L * .62 : L) + '%'; if (!n) b++; if (m === 60) d.append(Object.assign(document.createElement('i'), { className: 'milieu' })); if (m % 12 === 0) d.append(Object.assign(document.createElement('small'), { textContent: 'Do' + (m / 12 - 1) })); hote.append(d); this.k.set(m, d); }
    hote.addEventListener('pointerdown', e => { const t = e.target.closest('.touche'); if (t) surTouche(+t.dataset.midi); }); this.on = new Map();
  }
  // Touche jouée : juste, fausse ou libre
  jouee(m, quoi) { const t = this.k.get(m); if (!t) return; clearTimeout(t._m); t.dataset.jeu = quoi; t._m = setTimeout(() => delete t.dataset.jeu, quoi === 'faux' ? 450 : 260); }
  allumer(notes) { for (const t of this.numeros ?? []) delete t.dataset.doigt; this.numeros = []; for (const n of notes) if (n.doigt) { const t = this.k.get(n.midi); t.dataset.doigt = n.doigt; this.numeros.push(t); } const M = new Map(); for (const n of notes) M.set(n.midi, (M.get(n.midi) ?? 0) | (n.portee === undefined ? 4 : 1 << n.portee)); for (const [m] of this.on) if (!M.has(m)) delete this.k.get(m).dataset.on; for (const [m, v] of M) if (this.on.get(m) !== v) this.k.get(m).dataset.on = v; this.on = M; }
}
