// Accompagnement : l'appli joue l'autre main entre deux notes du pianiste, à la vitesse qu'elle lui entend, puis l'attend.
const EPS = 1e-4, AVANCE = .1;
// Passages de la partition traversés entre deux moments A et B = { t, passage } (B null : jusqu'à la fin)
export function chemin(A, B, { boucle: bl, ordre: O, fin }) {
  const L = []; if (bl) { const a = A.t < bl.debut - EPS || A.t >= bl.fin - EPS ? bl.debut : A.t; if (!B) L.push([a, bl.fin]); else if (B.t > a + EPS) L.push([a, B.t]); else L.push([a, bl.fin], [bl.debut, B.t]); }
  else if (!O) L.push([A.t, B ? B.t : fin]);
  else if (B && B.passage === A.passage) L.push([A.t, B.t]);
  else { L.push([A.t, O[A.passage].z]); for (let i = A.passage + 1; i < (B ? B.passage : O.length); i++) L.push([O[i].a, O[i].z]); if (B) L.push([O[B.passage].a, B.t]); }
  return L.filter(([a, z]) => z > a + EPS).map(([a, z]) => ({ a, z }));
}
// Allure du pianiste par rapport au tempo écrit : prevu et mis en secondes. Une hésitation isolée ne ralentit pas la suite.
export class Allure {
  constructor() { this.remettre(); }
  remettre() { this.r = 1; this.n = 0; this.ecarts = 0; }
  noter(prevu, mis) {
    if (prevu < .02 || mis < .02) return; const vu = prevu / mis, rel = vu / this.r; if (rel < .5 || rel > 2) { if (++this.ecarts < 2) return; } this.ecarts = 0;
    this.r = Math.min(2.5, Math.max(.2, this.r + (vu - this.r) * (this.n++ ? prevu < .2 ? .2 : .45 : .8)));
  }
}
export class Accompagnateur {
  constructor(moteur, main) { this.m = moteur; this.main = main; this.allure = new Allure(); this.voix = new Set(); this.g = this.g1 = 0; this.S = []; this.L = []; this.segs = []; this.but = 0; }
  duree(S) { let s = 0; for (const { a, z } of S) for (let b = a; b < z - EPS;) { const p = Math.min(.25, z - b); s += p / this.m.vitesse(b); b += p; } return s; }
  // Nouveau départ (début, clic dans la partition) : l'appli peut jouer seule jusqu'à la première note du pianiste
  depuis(S, but) { this.arreter(); this.quand = null; this.prevu = 0; this.lancer(S, but, .6); }
  // Le pianiste vient de jouer : on se cale sur lui, puis on repart. fini : appelé au bout du morceau
  suite(S, but, fini) {
    const ici = performance.now() / 1000; if (this.quand !== null) this.allure.noter(this.prevu, ici - this.quand); this.quand = ici; this.prevu = this.duree(S);
    const c = this.m.ctx, t = c?.currentTime ?? 0, sautees = this.L.slice(this.i ?? 0);
    for (const v of this.voix) if (v.t > t + .004) { try { v.src.stop(); } catch { /* */ } v.g.gain.value = 0; this.voix.delete(v); sautees.push(v.n); } // il est en avance : ces notes sont dépassées
      else if (!v.fini && v.fin <= this.g1 + EPS) { this.m.lacher(v, t); this.voix.delete(v); }
    this.g = this.g1; if (c) for (const x of new Set(sautees)) { const f = x.g + x.n.duree; if (f > this.g1 + .25) this.jouer(x, t + .005); } // sauf celles qui doivent encore résonner
    this.lancer(S, but, .005, fini);
  }
  lancer(S, but, delai, fini) {
    clearInterval(this.h); const m = this.m, c = m.ctx; this.S = []; this.L = []; this.segs = []; this.i = 0; this.but = but; this.fini = fini; let g = this.g;
    for (const { a, z } of S) { this.S.push({ a, z, g, gz: g + z - a }); for (const n of m.notes) if (+!!n.portee !== this.main && n.debut >= a - EPS && n.debut < z - EPS) this.L.push({ n, g: g + n.debut - a }); g += z - a; }
    this.L.sort((x, y) => x.g - y.g); this.g1 = g; if (!c || c.state !== 'running' && fini) { this.g = g; this.i = this.L.length; if (fini) { this.fini = null; fini(); } return; }
    this.t = c.currentTime + delai; let pret = !this.L.length || m.sons.size > 0; if (!pret) { const ok = () => { pret = true; }; m.pret.then(ok, ok); setTimeout(ok, 4000); }
    const tic = () => { if (!pret && delai > .1) { this.t = c.currentTime + delai; return; } this.avancer(); }; this.h = setInterval(tic, 20); tic();
  }
  jouer(x, quand) {
    const m = this.m, n = x.n; for (const v of this.voix) if (!v.fini && v.midi === n.midi) { m.lacher(v, quand, true); this.voix.delete(v); }
    const v = m.voix(n.midi, quand, m.bus[n.portee ? 1 : 0], (n.force ?? (n.ornement ? .5 : .62)) * .9); m.journal?.push({ quand, midi: n.midi, debut: n.debut, accomp: true }); if (!v) return; v.fin = x.g + n.duree; v.n = x; this.voix.add(v);
  }
  avancer() {
    const c = this.m.ctx, ici = c.currentTime; if (this.t < ici - .25) this.t = ici + .03; // après une suspension du son
    while (this.g < this.g1 - EPS && this.t < ici + AVANCE) {
      const s = this.S.find(s => this.g < s.gz - EPS), b = s.a + this.g - s.g, v = this.m.vitesse(b) * this.allure.r, pas = Math.min(v * .03, s.gz - this.g), z = this.g + pas; this.segs.push({ t: this.t, b, v });
      for (const x of this.voix) if (!x.fini && x.fin < z - EPS) { this.m.lacher(x, this.t + Math.max(0, x.fin - this.g) / v); this.voix.delete(x); }
      for (; this.i < this.L.length && this.L[this.i].g < z - EPS; this.i++) this.jouer(this.L[this.i], this.t + Math.max(0, this.L[this.i].g - this.g) / v);
      this.g = z; this.t += pas / v;
    }
    if (this.g >= this.g1 - EPS && ici >= this.t) { clearInterval(this.h); if (this.fini) { const f = this.fini; this.fini = null; for (const x of this.voix) this.m.lacher(x, ici); this.voix.clear(); f(); } }
  }
  // Où en est l'accompagnement : b en noires, reste en secondes avant la prochaine note du pianiste
  position() {
    const c = this.m.ctx; if (!c || !this.S.length || this.g >= this.g1 - EPS && c.currentTime >= this.t) return { b: this.but, reste: 0 };
    const t = c.currentTime - Math.min(.3, c.outputLatency || c.baseLatency || 0); let s = null; for (let i = this.segs.length - 1; i >= 0; i--) if (this.segs[i].t <= t) { s = this.segs[i]; break; }
    const b = s ? s.b + Math.min(.04, t - s.t) * s.v : this.S[0].a; return { b, reste: Math.max(0, this.t - t) + (this.g1 - this.g) / (this.m.vitesse(b) * this.allure.r) };
  }
  arreter() { clearInterval(this.h); this.fini = null; const c = this.m.ctx; if (c) for (const v of this.voix) { if (v.t > c.currentTime) { try { v.src.stop(); } catch { /* */ } v.g.gain.value = 0; } else if (!v.fini) this.m.lacher(v, c.currentTime, true); } this.voix.clear(); this.g = this.g1 = 0; this.S = []; this.L = []; this.i = 0; }
}
