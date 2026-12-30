"""Mesure le son du piano : volume régulier d'une note à l'autre, réponse à la force, saturation, justesse. Écrit un extrait dans tests/captures/.
python tests/test_son.py [DOSSIER_SITE_A_COMPARER]"""
import sys, subprocess, time, pathlib, base64, wave, numpy as np
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; cap = R / 'tests/captures'; cap.mkdir(exist_ok=True); ko = 0; T = 44100
def ok(n, c, d=''): global ko; ko += not c; print('OK   ' if c else 'ECHEC', n, d)
# Rend hors ligne une liste [midi, debut, duree, force, sortie] avec le vrai moteur de l'appli
RENDU = """async ([L, s]) => { const { Moteur } = await import('./js/audio.js'); let c; window.AudioContext = function () { return c = new OfflineAudioContext(2, s * 44100, 44100); }; const M = new Moteur(); c = null; const r0 = OfflineAudioContext.prototype.resume; OfflineAudioContext.prototype.resume = async () => {}; await M.reveiller(); await M.complet; OfflineAudioContext.prototype.resume = r0;
 for (const [m, t, d, f, o] of L) { const v = M.voix(m, t, o === undefined ? M.libre : M.bus[o], M.couches ? f : .8); if (d) M.lacher(v, t + d); } const b = await c.startRendering(), x = new Int16Array(b.length * 2); let pic = 0; for (const k of [0, 1]) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) { pic = Math.max(pic, Math.abs(d[i])); x[2 * i + k] = Math.max(-1, Math.min(1, d[i])) * 32767; } }
 const u = new Uint8Array(x.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return [btoa(t), pic, M.couches?.map(c => c.size), !!M.relache]; }"""
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
def serveur(d, port): return subprocess.Popen([sys.executable, str(d / 'lancer.py'), str(port)], stdout=subprocess.DEVNULL)
srv = [serveur(R, 8241)] + ([serveur(pathlib.Path(sys.argv[1]), 8242)] if len(sys.argv) > 1 else []); time.sleep(.6)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        def rendre(port, L, s): g = b.new_page(); g.goto(f'http://127.0.0.1:{port}/404.html'); t, pic, n, rel = g.evaluate(RENDU, [L, s]); g.close(); return np.frombuffer(base64.b64decode(t), np.int16).reshape(-1, 2) / 32768, pic, n, rel
        g = b.new_page(); g.goto('http://127.0.0.1:8241/'); g.wait_for_function('window.lecteur?.partition'); g.set_input_files('#fichier', str(R / 'tests/pdf/clara1-bravura.pdf')); g.wait_for_function("lecteur.partition.titre.includes('clara1')", timeout=60000)
        ex = g.evaluate("(() => { const P = lecteur.partition, v = 1.45; return P.jouables.filter(n => n.debut < 34).map(n => [n.midi, .1 + n.debut / v, n.duree / v, n.force, n.portee]); })()"); ok('les nuances changent la force', max(e[3] for e in ex) - min(e[3] for e in ex) > .15, f"{min(e[3] for e in ex):.2f} à {max(e[3] for e in ex):.2f}"); g.close()
        for nom, port in [('nouveau', 8241)] + ([('ancien', 8242)] if len(sys.argv) > 1 else []):
            N = list(range(21, 109)); x, pic, n, rel = rendre(port, [[m, i * 1.5, .9, .62] for i, m in enumerate(N)], len(N) * 1.5 + 1); mono = x.mean(1); V = np.array([db(mono[int((i * 1.5) * T):int((i * 1.5 + .5) * T)]) for i in range(len(N))]); lisse = np.polyval(np.polyfit(N, V, 4), N); e = np.abs(V - lisse)
            perte = max(db(np.sqrt((x ** 2).mean(1))[int(i * 1.5 * T):int((i * 1.5 + .5) * T)]) - V[i] for i in range(len(N))); print(nom, f': irrégularité mono moyenne {e.mean():.1f} dB, max {e.max():.1f} ; perte en mono {perte:.1f} dB')
            J = []
            for i, m in enumerate(N[:80]):
                y = mono[int((i * 1.5 + .1) * T):int((i * 1.5 + .8) * T)]; f = 440 * 2 ** ((m - 69) / 12); Y = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 18)); q = np.fft.rfftfreq(1 << 18, 1 / T); z = (q > f * .94) & (q < f * 1.06)
                if m >= 40: J.append(1200 * np.log2(q[z][Y[z].argmax()] / f))
            F = [k / 20 for k in range(3, 21)]; x2, *_ = rendre(port, [[60, i * 1.5, 1, f] for i, f in enumerate(F)], len(F) * 1.5 + 1); W = [db(x2[int(i * 1.5 * T):int((i * 1.5 + .5) * T)].mean(1)) for i in range(len(F))]
            def eclat(i): y = x2[int(i * 1.5 * T):int((i * 1.5 + .5) * T)].mean(1); s = np.abs(np.fft.rfft(y)) ** 2; q = np.fft.rfftfreq(len(y), 1 / T); return 10 * np.log10(s[q > 2000].sum() / s.sum())
            E = [eclat(i) for i in range(len(F))]; z, piz, *_ = rendre(port, ex, 25); fort, pf, *_ = rendre(port, [[m, .1, 2, 1] for m in (28, 40, 52, 56, 59, 64, 68, 71, 76, 80)], 4); print('  extrait', round(db(z), 1), 'dB, pic', round(piz, 2), '; accord fortissimo de 10 notes, pic', round(pf, 2)); print('  force→volume', [round(w) for w in W], '\n  force→éclat', [round(w) for w in E])
            f = wave.open(str(cap / f'piano-{nom}.wav'), 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(T); f.writeframes((np.clip(z, -1, 1) * 32767).astype(np.int16).tobytes()); f.close()
            if nom == 'nouveau': ok('90 sons et relâchements', n == [30, 30, 30] and rel, str(n)); ok('volume régulier', e.max() < 4, f'{N[int(e.argmax())]}'); ok('justesse', max(map(abs, J)) < 25, f'écart max {max(map(abs, J)):.0f} centièmes'); d = np.diff(W); ok('plus fort quand on appuie plus, sans saut', d.min() > -.3 and d.max() < 5.5, f'{d.min():.1f} à {d.max():.1f} dB'); ok('plus brillant quand on appuie plus', min(np.diff(E)) > -2.5 and E[-1] - E[0] > 10, f'{min(np.diff(E)):.1f}'); ok('pas de saturation', piz < .99 and pf < 1, f'{piz:.2f} {pf:.2f}')
        b.close()
finally: [s.terminate() for s in srv]
print('ÉCHECS :', ko); sys.exit(ko > 0)
