"""Syncs levels.json into web/js/levels_data.js and serves PokéTonte Web locally."""
import http.server
import json
import pathlib
import socketserver
import threading
import webbrowser

WEB_DIR = pathlib.Path(__file__).resolve().parent
ROOT_DIR = WEB_DIR.parent
PORT = 8765


def sync_levels_js():
    src = ROOT_DIR / "levels.json"
    dst = WEB_DIR / "js" / "levels_data.js"
    if src.exists():
        data = json.loads(src.read_text(encoding="utf-8"))
        dst.write_text(
            "export const LEVELS_DATA = "
            + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
            + ";\n",
            encoding="utf-8",
        )


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    sync_levels_js()
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), QuietHandler) as httpd:
        url = f"http://127.0.0.1:{PORT}/"
        print(f"PokéTonte Web disponible sur : {url}  (Ctrl+C pour arrêter)")
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServeur arrêté.")


if __name__ == "__main__":
    main()
