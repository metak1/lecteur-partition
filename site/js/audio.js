// Moteur audio : échantillons de piano, programmation à l'avance sur l'horloge audio.
const NOMS = { 0: 'C', 3: 'Ds', 6: 'Fs', 9: 'A' };
const fichier = m => `son/${NOMS[m % 12]}${Math.floor(m / 12) - 1}.mp3`;
const EPS = 1e-6;

export class Moteur {
  constructor() {
    this.ctx = null; this.sons = new Map(); this.actives = new Set(); this.segs = []; this.joue = false;
    this.pct = 1; this.coupe = [false, false]; this.boucle = null; this.notes = []; this.tempos = [{ debut: 0, noire: 100 }]; this.fin = 0;
    this.octets = new Map(); for (let m = 21; m <= 108; m += 3) { const p = fetch(fichier(m)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); p.catch(() => {}); this.octets.set(m, p); }
  }
  charger(p) { this.stop(); this.notes = p.jouables; this.tempos = p.tempos; this.fin = p.dureeTotale; this.ordre = null; this.is = 0; }

  // À appeler directement dans le geste de l'utilisateur (exigence d'iOS)
  reveiller() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C({ latencyHint: 'interactive' });
      const c = this.ctx; this.maitre = c.createGain(); this.maitre.gain.value = .75;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 6; comp.attack.value = .004;
      this.sonde = c.createAnalyser(); this.sonde.fftSize = 2048;
      this.maitre.connect(comp); comp.connect(this.sonde); this.sonde.connect(c.destination);
      this.bus = [0, 1].map(i => { const g = c.createGain(); g.gain.value = this.coupe[i] ? 0 : 1; g.connect(this.maitre); return g; });
      this.libre = c.createGain(); this.libre.connect(this.maitre);
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* */ }
      this.muet = document.createElement('audio'); this.muet.loop = true; this.muet.setAttribute('playsinline', ''); this.muet.src = pisteMuette();
      this.pret = Promise.all([...this.octets].map(async ([m, p]) => {
        const b = await decoder(c, await p.catch(() => fetch(fichier(m)).then(r => r.arrayBuffer()))), d = b.getChannelData(0); let i = 0; const lim = Math.min(d.length, b.sampleRate * .12); while (i < lim && Math.abs(d[i]) < .004) i++;
        this.sons.set(m, { b, dec: i < lim ? Math.max(0, i / b.sampleRate - .003) : 0 });
      })).then(() => { this.octets.clear(); });
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
    if (this.muet.paused) this.muet.play().catch(() => {});
    return this.pret;
  }
  couper(i, v) { this.coupe[i] = v; if (this.ctx) this.bus[i].gain.setTargetAtTime(v ? 0 : 1, this.ctx.currentTime, .015); }

  voix(midi, t, sortie, vol = .8) {
    const base = Math.min(108, Math.max(21, 21 + Math.round((midi - 21) / 3) * 3)), s = this.sons.get(base); if (!s) return null;
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain(); src.buffer = s.b; src.playbackRate.value = 2 ** ((midi - base) / 12);
    g.gain.value = vol; src.connect(g); g.connect(sortie); src.start(t, s.dec);
    const v = { src, g, midi, t }; src.onended = () => { this.actives.delete(v); g.disconnect(); }; return v;
  }
  lacher(v, t, vite) { v.g.gain.setTargetAtTime(0, Math.max(t, v.t), vite ? .02 : .09); v.src.stop(Math.max(t, v.t) + (vite ? .15 : .8)); v.fini = true; }
  taire() { const t = this.ctx.currentTime; for (const v of this.apercu ?? []) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .02); } this.apercu = []; }
  async essai(midis) { // écoute d'une note en pause
    await this.reveiller(); const t = this.ctx.currentTime + .01;
    this.taire();
    this.apercu = midis.map(m => this.voix(m, t, this.libre)).filter(Boolean); for (const v of this.apercu) this.lacher(v, t + 1.4);
  }

  enfoncer(m, force = .8) { if (!this.ctx) return; this.relacher(m, true); const v = this.voix(m, this.ctx.currentTime, this.libre, .3 + .6 * force); if (v) (this.tenues ??= new Map()).set(m, v); }
  relacher(m, vite) { const v = this.tenues?.get(m); if (v) { this.tenues.delete(m); this.lacher(v, this.ctx.currentTime, vite); } }

  // Métronome : this.metro = { mes: temps par mesure, temps?: [{ t, fort }] pour une vraie partition }, calé sur la même horloge que les notes
  clic(t, fort) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.value = fort ? 1600 : 1100; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(fort ? .5 : .28, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.connect(g); g.connect(this.libre); o.start(t); o.stop(t + .06); (this.clics ??= new Set()).add(o); o.onended = () => this.clics.delete(o); this.journalClics?.push(t); }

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
  vider() { const t = this.ctx.currentTime; for (const o of this.clics ?? []) try { o.stop(); } catch { /* */ } for (const v of this.actives) { if (v.t > t) { try { v.src.stop(); } catch { /* */ } v.g.gain.value = 0; } else this.lacher(v, t, true); } this.actives.clear(); }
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
        const x = this.voix(n.midi, quand, this.bus[n.portee], n.ornement ? .55 : .8); if (!x) continue;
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
const decoder = (c, o) => new Promise((ok, non) => { const p = c.decodeAudioData(o, ok, non); p?.catch?.(non); });
function pisteMuette() { // WAV silencieux d'une demi-seconde
  const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true);
  new Uint8Array(b, 44).fill(128); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
