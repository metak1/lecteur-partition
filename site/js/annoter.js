// Annotations sur la partition : crayon, surligneur, texte, gomme. Coordonnées de l'image du système, une liste par partition.
const NS = 'http://www.w3.org/2000/svg', el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; }, r = Math.round;
const COULEURS = ['#c0182b', '#1b2024', '#1c7a45'], NUANCE = /^(p{1,4}|mp|mf|f{1,4}|sfz?|cresc\.|dim\.|rit\.|a tempo)$/, IDEES = ['p', 'mp', 'mf', 'f', 'cresc.', 'dim.', 'rit.', 'Respirer', 'Attention'];
const courbe = p => { if (p.length < 4) return ''; if (p.length === 4) return `M${p[0]} ${p[1]}L${p[2]} ${p[3]}`; let d = `M${p[0]} ${p[1]}`; for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${r((p[i] + p[i + 2]) / 2)} ${r((p[i + 1] + p[i + 3]) / 2)}`; return d + `L${p.at(-2)} ${p.at(-1)}`; };
export class Annotations {
  constructor(vue, barre, { lire, garder, change }) {
    Object.assign(this, { vue, barre, lire, garder, change }); this.L = []; this.avant = []; this.outil = null; this.couleur = COULEURS[0]; this.actif = false; this.stylet = false; this.doigts = new Map(); const z = this.zone = vue.zone;
    for (const b of barre.querySelectorAll('[data-outil]')) b.onclick = () => this.choisir(this.outil === b.dataset.outil ? null : b.dataset.outil);
    for (const b of barre.querySelectorAll('[data-c]')) { b.style.setProperty('--c', COULEURS[b.dataset.c]); b.onclick = () => { this.couleur = COULEURS[b.dataset.c]; if (this.outil === 'gomme' || !this.outil) this.outil = 'trait'; this.choisir(this.outil); }; }
    barre.querySelector('[data-annuler]').onclick = () => { if (!this.avant.length) return; this.L = JSON.parse(this.avant.pop()); this.fini(); }; barre.querySelector('[data-fin]').onclick = () => this.basculer(false);
    z.addEventListener('pointerdown', e => this.bas(e)); z.addEventListener('pointermove', e => this.bouge(e)); for (const t of ['pointerup', 'pointercancel']) z.addEventListener(t, e => this.haut(e, t));
    z.addEventListener('touchstart', e => { if (this.actif && this.outil && e.touches[0].touchType === 'stylus') e.preventDefault(); }, { passive: false }); // Apple Pencil : écrire plutôt que défiler
  }
  charger() { this.L = this.lire(); if (!Array.isArray(this.L)) this.L = []; this.avant = []; this.dessiner(); this.maj(); }
  basculer(on = !this.actif) { this.actif = on; this.barre.hidden = !on; this.choisir(on ? this.outil ?? 'trait' : null); if (on) this.zone.focus({ preventScroll: true }); this.change(on); }
  choisir(o) { this.outil = o; this.maj(); }
  maj() { for (const b of this.barre.querySelectorAll('[data-outil]')) b.setAttribute('aria-pressed', b.dataset.outil === this.outil); for (const b of this.barre.querySelectorAll('[data-c]')) b.setAttribute('aria-pressed', COULEURS[b.dataset.c] === this.couleur); this.barre.querySelector('[data-annuler]').disabled = !this.avant.length; this.zone.classList.toggle('annote', this.actif && !!this.outil); this.zone.style.touchAction = this.actif && this.outil && !this.stylet ? 'none' : ''; }
  retenir() { this.avant.push(JSON.stringify(this.L)); if (this.avant.length > 40) this.avant.shift(); }
  fini() { this.dessiner(); this.garder(this.L); this.maj(); }
  point(e, v) { const s = this.vue.p.systemes[v._i], b = v.getBoundingClientRect(), k = s.largeur / b.width; return [r((e.clientX - b.left) * k), r((e.clientY - b.top) * k - s.margeHaut)]; }
  dessiner() {
    this.E = new Map(); for (const v of this.vue.svgs) v._annot.replaceChildren();
    for (const a of this.L) { const v = this.vue.svgs[a?.s]; if (!v) continue; const u = this.vue.p.systemes[a.s].interligne; let e; if (a.t === 'texte') { e = el('text', { x: a.x, y: a.y, fill: a.c, 'font-size': 1.9 * u, class: NUANCE.test(a.txt) ? 'nuance' : '' }, v._annot); e.textContent = a.txt; } else if (Array.isArray(a.p)) e = el('path', { d: courbe(a.p), ...this.style(a, u) }, v._annot); if (e) this.E.set(a, e); }
  }
  style(a, u) { return a.t === 'fluo' ? { stroke: a.c, 'stroke-width': 1.2 * u, opacity: .28 } : { stroke: a.c, 'stroke-width': .2 * u }; }
  bas(e) {
    if (!this.actif) return; if (e.pointerType === 'pen' && !this.stylet) { this.stylet = true; this.maj(); } if (!this.outil || e.button) return; if (this.stylet && e.pointerType === 'touch') return; // avec un stylet, le doigt sert à défiler
    this.doigts.set(e.pointerId, [e.clientX, e.clientY]); if (this.doigts.size > 1) { this.trait?.e.remove(); this.trait = null; return; } // deux doigts : défiler
    const v = e.target.closest?.('svg.systeme'); if (!v) return; const [x, y] = this.point(e, v), u = this.vue.p.systemes[v._i].interligne; this.zone.setPointerCapture?.(e.pointerId);
    if (this.outil === 'texte') return void (this.pose = { s: v._i, x, y }); if (this.outil === 'gomme') { this.trait = { gomme: true, v, retenu: false }; return this.gommer(x, y); }
    const a = { s: v._i, t: this.outil, c: this.couleur, p: [x, y] }; this.trait = { a, v, u, e: el('path', this.style(a, u), v._annot) };
  }
  bouge(e) {
    const d = this.doigts.get(e.pointerId); if (!d) return; this.doigts.set(e.pointerId, [e.clientX, e.clientY]); if (this.doigts.size > 1) { const n = this.doigts.size; this.zone.scrollLeft -= (e.clientX - d[0]) / n; this.zone.scrollTop -= (e.clientY - d[1]) / n; this.pose = null; return; }
    const T = this.trait; if (!T) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = this.point(q, T.v); if (T.gomme) this.gommer(x, y); else if (Math.hypot(x - T.a.p.at(-2), y - T.a.p.at(-1)) > .18 * T.u) T.a.p.push(x, y); } if (!T.gomme) T.e.setAttribute('d', courbe(T.a.p));
  }
  haut(e, quoi) {
    const seul = this.doigts.size === 1; if (!this.doigts.delete(e.pointerId)) return; const T = this.trait; this.trait = null; if (this.pose && seul && quoi === 'pointerup') { const p = this.pose; this.pose = null; return this.ecrire(p); } this.pose = null; if (!T) return;
    if (T.gomme) { if (T.retenu) this.fini(); return; } if (T.a.p.length < 4) T.a.p.push(T.a.p[0] + 1, T.a.p[1]); this.retenir(); this.L.push(T.a); this.fini(); // un simple point reste visible
  }
  gommer(x, y) {
    const T = this.trait, u = this.vue.p.systemes[T.v._i].interligne, touche = a => { if (a.s !== T.v._i) return false; if (a.t === 'texte') { const b = this.E.get(a)?.getBBox(); return b && x > b.x - .4 * u && x < b.x + b.width + .4 * u && y > b.y && y < b.y + b.height; } const R = (a.t === 'fluo' ? 1 : .7) * u; for (let i = 0; i < a.p.length - 2; i += 2) { const [ax, ay, bx, by] = a.p.slice(i, i + 4), l = (bx - ax) ** 2 + (by - ay) ** 2, t = l ? Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)) : 0; if (Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < R) return true; } return false; };
    const reste = this.L.filter(a => !touche(a)); if (reste.length === this.L.length) return; if (!T.retenu) { this.retenir(); T.retenu = true; } for (const a of this.L) if (!reste.includes(a)) this.E.get(a)?.remove(); this.L = reste;
  }
  ecrire({ s, x, y }) {
    const d = document.createElement('dialog'); d.id = 'fen-texte'; d.innerHTML = `<form method="dialog"><h2>Écrire sur la partition</h2><input type="text" maxlength="60" aria-label="Texte" autocomplete="off"><p class="idees">${IDEES.map(t => `<button type="button">${t}</button>`).join('')}</p><footer><button class="plein" value="ok">Ajouter</button><button type="button" data-non>Annuler</button></footer></form>`;
    const i = d.querySelector('input'), pose = t => { t = t.trim(); d.close(); if (!t) return; this.retenir(); this.L.push({ s, t: 'texte', x, y, c: this.couleur, txt: t }); this.fini(); };
    d.querySelector('form').onsubmit = e => { e.preventDefault(); pose(i.value); }; for (const b of d.querySelectorAll('.idees button')) b.onclick = () => pose(b.textContent); d.querySelector('[data-non]').onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); i.focus();
  }
}
