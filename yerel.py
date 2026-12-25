import http.server,sys
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): return super().translate_path(p[5:] if p.startswith('/denk') else '/yok')
    def log_message(s,*a):pass
import functools;http.server.ThreadingHTTPServer(('',int(sys.argv[1])),functools.partial(H,directory='docs')).serve_forever()
