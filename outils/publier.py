"""À lancer avant chaque mise en ligne : liste les fichiers de site/ et leur empreinte pour l'usage sans connexion.  python outils/publier.py [dossier]"""
import datetime, hashlib, json, pathlib, sys
S = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).parent.parent / 'site'
L = {p.relative_to(S).as_posix(): p for p in sorted(S.rglob('*')) if p.is_file() and p.name not in ('sw.js', 'sw-liste.js', '404.html') and not any(x.startswith('.') for x in p.relative_to(S).parts)}
# Date affichée dans « Mes partitions » : ne change que si un autre fichier a changé
V = S / 'js/version.js'; L.setdefault('js/version.js', V); L = dict(sorted(L.items())); e = hashlib.sha256(b''.join(p.read_bytes() for n, p in L.items() if p != V)).hexdigest()[:12]
if not V.exists() or e not in V.read_text('utf-8'): V.write_text(f"export const VERSION = '{datetime.datetime.now():%d/%m/%Y à %H:%M}'; // {e}\n", encoding='utf-8', newline='\n')
tailles = [p.stat().st_size for p in L.values()]; gros = [n for n, p in L.items() if p.stat().st_size > 25 * 2**20]
if gros or len(L) > 990: sys.exit(f'Trop gros pour Cloudflare Pages (25 Mo par fichier, 1000 fichiers) : {gros or len(L)}')
(S / 'sw-liste.js').write_text('self.LISTE = ' + json.dumps({n: hashlib.sha256(p.read_bytes()).hexdigest()[:12] for n, p in L.items()}, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8', newline='\n')
print(f'{len(L)} fichiers, {sum(tailles) / 1e6:.0f} Mo : le dossier « {S.name} » est prêt à être mis en ligne.')
