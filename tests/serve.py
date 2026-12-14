"""Test server: serves the Mizan app dir, harness files under /__h/, collects POST /__probe results."""
import http.server, sys, os, functools, json
app_dir, harness_dir, out = sys.argv[1], sys.argv[2], sys.argv[3]
port = int(sys.argv[4]) if len(sys.argv) > 4 else 8797

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        if p.startswith('/__h/'):
            return os.path.join(harness_dir, p[len('/__h/'):])
        return super().translate_path(path)
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(n)
        if self.path.startswith('/__probe'):
            with open(out, 'ab') as f:
                f.write(body + b'\n')
            self.send_response(204); self.end_headers(); return
        # swallow app sync calls (no real server in tests)
        self.send_response(404); self.send_header('Content-Type', 'application/json'); self.end_headers()
        self.wfile.write(b'{"ok":false}')

http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=app_dir)).serve_forever()
