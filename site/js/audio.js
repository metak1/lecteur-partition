// Moteur audio : échantillons de piano, programmation à l'avance sur l'horloge audio.
const NOMS = { 0: 'C', 3: 'Ds', 6: 'Fs', 9: 'A' };
const fichier = (m, c) => `son/${NOMS[m % 12]}${Math.floor(m / 12) - 1}-${c + 1}.mp3`, CENTRES = [.34, .6, .88], VOLUME = .44; // trois forces de frappe : douce, moyenne, forte
const EPS = 1e-6;

export class Moteur {
  constructor() {
    this.ctx = null; this.couches = [new Map(), new Map(), new Map()]; this.sons = this.couches[1]; this.actives = new Set(); this.segs = []; this.joue = false;
    this.pct = 1; this.coupe = [false, false]; this.boucle = null; this.notes = []; this.tempos = [{ debut: 0, noire: 100 }]; this.fin = 0;
    this.octets = new Map(); for (let m = 21; m <= 108; m += 3) { const p = fetch(fichier(m, 1)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); p.catch(() => {}); this.octets.set(m, p); }
  }
  charger(p) { this.stop(); this.notes = p.jouables; this.tempos = p.tempos; this.fin = p.dureeTotale; this.ordre = null; this.is = 0; }

  // À appeler directement dans le geste de l'utilisateur (exigence d'iOS)
  reveiller() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C({ latencyHint: 'interactive' });
      const c = this.ctx; this.maitre = c.createGain(); this.maitre.gain.value = .75;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .3;
      this.sonde = c.createAnalyser(); this.sonde.fftSize = 2048;
      this.maitre.connect(comp); const salle = c.createConvolver(), eau = c.createGain(); salle.buffer = echo(c); eau.gain.value = .16; this.maitre.connect(salle); salle.connect(eau); eau.connect(comp); this.tic = c.createGain(); this.tic.connect(comp); comp.connect(this.sonde); this.sonde.connect(c.destination);
      this.bus = [0, 1].map(i => { const g = c.createGain(); g.gain.value = this.coupe[i] ? 0 : 1; g.connect(this.maitre); return g; });
      this.libre = c.createGain(); this.libre.connect(this.maitre);
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* */ }
      this.muet = document.createElement('audio'); this.muet.loop = true; this.muet.setAttribute('playsinline', ''); this.muet.src = pisteMuette();
      this.pret = Promise.all([...this.octets].map(async ([m, p]) => {
        try { this.sons.set(m, await preparer(c, await p.catch(() => prendre(fichier(m, 1))))); } catch { /* une note voisine la remplace */ }
      })).then(() => { this.octets.clear(); this.complet = this.completer(); });
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
    if (this.muet.paused) this.muet.play().catch(() => {});
    return this.pret;
  }
  // Les sons doux et forts arrivent ensuite, sans retarder la première lecture ; en leur absence, le son moyen les remplace
  async completer() {
    const c = this.ctx, L = [0, 2].flatMap(k => [...this.sons.keys()].map(m => [k, m])).sort((a, b) => Math.abs(a[1] - 62) - Math.abs(b[1] - 62)); prendre('son/relache.mp3').then(o => decoder(c, o)).then(b => { this.relache = b; }).catch(() => {});
    await Promise.all([0, 1].map(async () => { for (let x; (x = L.shift());) try { this.couches[x[0]].set(x[1], await preparer(c, await prendre(fichier(x[1], x[0])))); } catch { /* le son moyen suffit */ } }));
  }
  couper(i, v) { this.coupe[i] = v; if (this.ctx) this.bus[i].gain.setTargetAtTime(v ? 0 : 1, this.ctx.currentTime, .015); }

  // force de 0 à 1 : elle choisit l'enregistrement (doux, moyen, fort), puis règle le volume et l'éclat
  voix(midi, t, sortie, force = .62) {
    force = Math.min(1, Math.max(.05, force)); let base = Math.min(108, Math.max(21, 21 + Math.round((midi - 21) / 3) * 3)); if (!this.sons.has(base)) base = [3, -3, 6, -6].map(e => base + e).find(b => this.sons.has(b)); const k = force < .46 ? 0 : force < .75 ? 1 : 2, c = this.couches[k].has(base) ? k : 1, s = this.couches[c].get(base); if (!s) return null;
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain(), e = this.ctx.createBiquadFilter(); src.buffer = s.b; src.playbackRate.value = 2 ** ((midi - base) / 12);
    e.type = 'highshelf'; e.frequency.value = 2200; e.gain.value = Math.min(6, Math.max(-14, (force - CENTRES[c]) * 26)); g.gain.value = VOLUME * (force / .62) ** 1.4; src.connect(e); e.connect(g); g.connect(sortie); src.start(t, s.dec);
    const v = { src, g, midi, t, force, sortie }; src.onended = () => { this.actives.delete(v); g.disconnect(); }; return v;
  }
  lacher(v, t, vite) { // les étouffoirs arrêtent l'aigu plus vite que le grave ; les notes les plus hautes n'en ont pas
    const q = Math.max(t, v.t), libre = v.midi >= 90, tau = vite ? .02 : libre ? .5 : .13 - .07 * (v.midi - 21) / 69; v.g.gain.setTargetAtTime(0, q, tau); v.src.stop(q + tau * 8); v.fini = true;
    if (vite || libre || !this.relache || v.muette) return; const c = this.ctx, src = c.createBufferSource(), g = c.createGain(); src.buffer = this.relache; g.gain.value = .018 + .02 * v.force; src.connect(g); g.connect(v.sortie); src.start(q, Math.round((v.midi - 21) / 3) * .5 + .02, .45); v.bruit = src; src.onended = () => g.disconnect();
  }
  taire() { const t = this.ctx.currentTime; for (const v of this.apercu ?? []) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .02); } this.apercu = []; }
  async essai(midis) { // écoute d'une note en pause
    await this.reveiller(); const t = this.ctx.currentTime + .01;
    this.taire();
    this.apercu = midis.map(m => this.voix(m, t, this.libre)).filter(Boolean); for (const v of this.apercu) this.lacher(v, t + 1.4);
  }

  enfoncer(m, force = .62) { if (!this.ctx) return; this.relacher(m, true); const v = this.voix(m, this.ctx.currentTime, this.libre, force); if (v) (this.tenues ??= new Map()).set(m, v); }
  relacher(m, vite) { const v = this.tenues?.get(m); if (v) { this.tenues.delete(m); this.lacher(v, this.ctx.currentTime, vite); } }

  // Métronome : this.metro = { mes: temps par mesure, temps?: [{ t, fort }] pour une vraie partition }, calé sur la même horloge que les notes
  clic(t, fort) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.value = fort ? 1600 : 1100; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(fort ? .5 : .28, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.connect(g); g.connect(this.tic); o.start(t); o.stop(t + .06); (this.clics ??= new Set()).add(o); o.onended = () => this.clics.delete(o); this.journalClics?.push(t); }

  // ---- Ordre de jeu : segments {a, z} quand la partition a des reprises ----
  segmentDe(b, pref = 0) { const O = this.ordre, dans = s => s && b >= s.a - EPS && b < s.z - EPS; if (!O) return 0; if (dans(O[pref])) return pref; const i = O.findIndex(dans); return i >= 0 ? i : O.findIndex(s => s.a > b); }
  // ---- Temps : battements (noires) <-> horloge audio, par segments successifs ----
  vitesse(b) { let v = this.tempos[0].noire; for (const t of this.tempos) if (t.debut <= b + EPS) v = t.noire; else break; return v / 60 * this.pct; }
  async lire(b, silence, is) { // silence : {temps, battements}
    this.jeton = (this.jeton ?? 0) + 1; const j = this.jeton; await this.reveiller(); if (j !== this.jeton) return false;
    this.taire();
    this.vider(); this.B = b; this.is = this.segmentDe(b, is); this.T = this.ctx.currentTime + .06; this.segs = []; this.joue = true;
    this.sil = silence ? { ...silence, reste: silence.battements } : null;
    this.minuterie = setInterval(() => this.avancer(), 25); this.avancer(); return true;
  }
  deplacer(b, is = this.is) { if (!this.joue) return; this.vider(); this.B = b; this.is = this.segmentDe(b, is); this.T = this.ctx.currentTime + .04; this.sil = null; this.segs = []; this.avancer(); }
  vider() { const t = this.ctx.currentTime; for (const o of this.clics ?? []) try { o.stop(); } catch { /* */ } for (const v of this.actives) { if (v.t > t) { try { v.src.stop(); } catch { /* */ } v.g.gain.value = 0; } else this.lacher(v, t, true); try { v.bruit?.stop(); } catch { /* */ } } this.actives.clear(); }
  stop() { this.jeton = (this.jeton ?? 0) + 1; clearInterval(this.minuterie); if (this.joue) this.vider(); this.joue = false; this.sil = null; }
  avancer() {
    const c = this.ctx, horizon = c.currentTime + (document.hidden ? 1.6 : .18);
    if (this.T < c.currentTime - .25) this.T = c.currentTime + .05; // reprise après suspension
    while (this.joue && this.T < horizon) {
      if (this.sil) { // silence de départ, au tempo en cours
        const v = this.vitesse(this.B), par = this.sil.battements / this.sil.temps; let pas = Math.min(this.sil.reste, v * .05);
        if (this.metro) { const q = this.sil.reste / par; if (Math.abs(q - Math.round(q)) < 1e-4) this.clic(this.T, Math.round(q) % this.metro.mes === 0); pas = Math.min(pas, this.sil.reste - (Math.ceil(q - 1e-4) - 1) * par); }
        this.segs.push({ t: this.T, b: this.B, v: 0, o: this.is, k: this.tours ?? 0, compte: Math.ceil(this.sil.reste / par - EPS), reste: this.sil.reste, vs: v }); this.T += pas / v; this.sil.reste -= pas; if (this.sil.reste < EPS) this.sil = null; continue;
      }
      const bl = this.boucle, O = bl ? null : this.ordre; let seg = O?.[this.is];
      if (O && !(seg && this.B >= seg.a - EPS && this.B <= seg.z + EPS)) seg = O[this.is = this.segmentDe(this.B)]; // boucle ou reprises changées en cours de route
      const fin = bl && this.B < bl.fin + EPS ? bl.fin : seg ? seg.z : this.fin;
      if (this.B >= fin - EPS) {
        for (const v of this.actives) if (!v.fini) this.lacher(v, this.T);
        if (bl) { this.B = bl.debut; this.tours = (this.tours ?? 0) + 1; if (bl.fin - bl.debut < .01) return this.stop(); continue; }
        if (seg && O[this.is + 1]) { this.B = O[++this.is].a; continue; }
        this.segs.push({ t: this.T, b: this.B, v: 0, o: this.is, k: this.tours ?? 0, fini: true }); clearInterval(this.minuterie); return;
      }
      const v = this.vitesse(this.B); let pas = Math.min(v * .05, fin - this.B);
      for (const t of this.tempos) if (t.debut > this.B + EPS) { pas = Math.min(pas, t.debut - this.B); break; }
      const a = this.B, z = a + pas; this.segs.push({ t: this.T, b: a, v, o: this.is, k: this.tours ?? 0 }); if (this.metro?.temps) { for (const q of this.metro.temps) if (q.t >= a - EPS && q.t < z - EPS) this.clic(this.T + Math.max(0, q.t - a) / v, q.fort); } else if (this.metro) for (let k = Math.ceil(a - EPS); k < z - EPS; k++) this.clic(this.T + Math.max(0, k - a) / v, k % this.metro.mes === 0);
      for (const x of this.actives) if (!x.fini && x.fin < z - EPS) this.lacher(x, this.T + Math.max(0, x.fin - a) / v);
      for (let i = this.rang(a - EPS); i < this.notes.length && this.notes[i].debut < z - EPS; i++) {
        const n = this.notes[i], quand = this.T + (n.debut - a) / v;
        for (const x of this.actives) if (!x.fini && x.midi === n.midi && x.portee === n.portee) this.lacher(x, quand, true);
        const x = this.voix(n.midi, quand, this.bus[n.portee], n.force ?? (n.ornement ? .5 : .62)); if (!x) continue;
        x.fin = n.debut + n.duree; x.portee = n.portee; this.actives.add(x); this.journal?.push({ quand, midi: n.midi, debut: n.debut });
        if (x.fin < z - EPS) this.lacher(x, quand + n.duree / v);
      }
      this.B = z; this.T += pas / v;
    }
    const seuil = c.currentTime - 1; while (this.segs.length > 2 && this.segs[1].t < seuil) this.segs.shift();
  }
  rang(b) { let a = 0, z = this.notes.length; while (a < z) { const m = a + z >> 1; if (this.notes[m].debut < b) a = m + 1; else z = m; } return a; }
  // Position entendue en ce moment
  position(recul = 0) { // recul : secondes avant maintenant
    if (!this.segs.length) return { b: this.B ?? 0 };
    const t = this.ctx.currentTime - Math.min(.3, this.ctx.outputLatency || this.ctx.baseLatency || 0) - recul; let s = this.segs[0];
    for (let i = this.segs.length - 1; i >= 0; i--) if (this.segs[i].t <= t) { s = this.segs[i]; break; }
    return { b: s.b + Math.max(0, t - s.t) * s.v, o: s.o, tour: s.k, compte: s.compte, avant: s.reste === undefined ? undefined : s.reste - Math.max(0, t - s.t) * s.vs, fini: s.fini && t >= s.t };
  }
  niveau() { if (!this.sonde) return 0; const d = new Float32Array(this.sonde.fftSize); this.sonde.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); }
}
const prendre = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
// Début réel du son : les navigateurs n'ajoutent pas tous le même blanc au décodage
async function preparer(c, o) { const b = await decoder(c, o), d = b.getChannelData(0), lim = Math.min(d.length, b.sampleRate * .15); let pic = 0, i = 0; for (let k = 0; k < lim; k++) pic = Math.max(pic, Math.abs(d[k])); while (i < lim && Math.abs(d[i]) < pic * .05) i++; return { b, dec: Math.max(0, i / b.sampleRate - .003) }; }
// Résonance d'une petite salle : bruit stéréo qui s'éteint en 1,3 s et s'assombrit
function echo(c) {
  const n = Math.round(c.sampleRate * 1.3), b = c.createBuffer(2, n, c.sampleRate); let g = 7; const alea = () => ((g = g * 16807 % 2147483647) / 1073741823.5) - 1;
  for (const k of [0, 1]) { const d = b.getChannelData(k), pre = Math.round(c.sampleRate * .012); let y = 0; for (let i = pre; i < n; i++) { const t = (i - pre) / (n - pre), a = .5 * (1 - t) + .05; y += a * (alea() - y); d[i] = y * Math.exp(-5.5 * t) * Math.min(1, (i - pre) / 400); } }
  return b;
}
const decoder = (c, o) => new Promise((ok, non) => { const p = c.decodeAudioData(o, ok, non); p?.catch?.(non); });
function pisteMuette() { // WAV silencieux d'une demi-seconde
  const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true);
  new Uint8Array(b, 44).fill(128); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
