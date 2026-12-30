"""Prépare les sons du piano (site/son) à partir des paquets npm @audio-samples/piano-mp3-velocity4, 8, 12 et -release 1.0.5.
python outils/sons.py DOSSIER   (DOSSIER/velocity4/package/audio/…). Demande numpy et imageio-ffmpeg.
Même volume pour les trois forces (le moteur règle le volume), stéréo resserrée pour rester pleine sur un haut-parleur mono."""
import sys, subprocess, pathlib, numpy as np, imageio_ffmpeg
from concurrent.futures import ThreadPoolExecutor
F = imageio_ffmpeg.get_ffmpeg_exe(); S = pathlib.Path(sys.argv[1]); D = pathlib.Path(__file__).parent.parent / 'site/son'; T = 48000
NOTES = [(m, {0: 'C', 3: 'D#', 6: 'F#', 9: 'A'}[m % 12] + str(m // 12 - 1)) for m in range(21, 109, 3)]; FORCES = (4, 8, 12)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
lire = lambda f: np.frombuffer(subprocess.run([F, '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(T), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def ecrire(x, f, debit): subprocess.run([F, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(T), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', debit, str(f)], input=x.astype(np.float32).tobytes(), check=True)
def couper(x, avant=.006): a = np.abs(x).max(1); return x[max(0, int(np.argmax(a > a.max() * .05) - avant * T)):]
def note(m, n, v):
    x = couper(lire(S / f'velocity{v}/package/audio/{n}v{v}.mp3')); M, C = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    C *= min(1, 10 ** ((db(M[:T]) - 5 - db(C[:T])) / 20)); x = np.stack([M + C, M - C], 1) # les côtés restent 5 dB sous le centre
    k = min(len(x), int(T * np.interp(m, [21, 48, 72, 84, 108], [10, 8.5, 6, 4, 2.5]))); x = x[:k]; r = int(k * .3); x[-r:] *= (np.cos(np.linspace(0, np.pi, r)) / 2 + .5)[:, None]
    d = int(.004 * T); x[:d] *= np.linspace(0, 1, d)[:, None]; return x, db(x[:T // 2].mean(1))
with ThreadPoolExecutor(10) as p:
    X = dict(zip([(m, v) for m, _ in NOTES for v in FORCES], p.map(lambda a: note(*a), [(m, n, v) for m, n in NOTES for v in FORCES]))); ms = [m for m, _ in NOTES]
    c = np.polyfit(ms, [X[m, 12][1] for m in ms], 3); cible = {m: np.polyval(c, m) for m in ms} # une courbe régulière du grave à l'aigu
    haut = max(np.abs(X[k][0]).max() * 10 ** ((cible[k[0]] - X[k][1]) / 20) for k in X); print('gain commun', round(.9 / haut, 3))
    D.mkdir(exist_ok=True); L = [(X[m, v][0] * 10 ** ((cible[m] - X[m, v][1]) / 20) * .9 / haut, D / f"{n.replace('#', 's')}-{i + 1}.mp3") for m, n in NOTES for i, v in enumerate(FORCES)]
    list(p.map(lambda a: ecrire(*a, '128k'), L)); pas = int(.5 * T); r = np.zeros((pas * 30, 1)) # bruits de relâchement, un toutes les demi-secondes
    for i, m in enumerate(ms): y = lire(S / f'release/package/audio/rel{m - 20}.mp3').mean(1)[:int(.44 * T)]; y[-2400:] *= np.linspace(1, 0, 2400); r[i * pas:i * pas + len(y), 0] = y * .5
    ecrire(r, D / 'relache.mp3', '64k')
print(sum(f.stat().st_size for f in D.glob('*-?.mp3')) / 1e6, 'Mo,', round(sum(len(x) for x, _ in X.values()) / T), 's')
