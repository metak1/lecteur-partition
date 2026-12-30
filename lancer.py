"""Lance le lecteur en local.  python lancer.py [port] [--reseau]
--reseau : accessible aussi depuis un téléphone sur le même Wi-Fi."""
import functools, http.server, pathlib, socket, sys
class Serveur(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # le navigateur demande les 30 sons d'un coup
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.mp3': 'audio/mpeg'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
port = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8000); reseau = '--reseau' in sys.argv
print(f'Lecteur : http://localhost:{port}')
if reseau:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try: s.connect(('192.0.2.1', 9)); print(f'Téléphone (même Wi-Fi) : http://{s.getsockname()[0]}:{port}')
    except OSError: pass
    finally: s.close()
Serveur(('0.0.0.0' if reseau else '127.0.0.1', port), functools.partial(H, directory=str(pathlib.Path(__file__).parent / 'site'))).serve_forever()
