# ИИ: Codex помог подготовить локальный сервер. Запись №1 в README.
"""Preview the static «Именно» landing page on localhost."""

import argparse
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


DIRECTORY = Path(__file__).resolve().parent
PAGE = DIRECTORY / "index.html"
ASSET_TYPES = {
    ".jpg": "image/jpeg",
    ".pdf": "application/pdf",
    ".svg": "image/svg+xml",
    ".ttf": "font/ttf",
    ".woff2": "font/woff2",
}
ASSET_PATH = re.compile(r"/src/assets/([A-Za-z0-9_-]+\.(?:jpg|pdf|svg|ttf|woff2))")


def web_file(path):
    if path in ("/", "/index.html", "/imenno-hero.html"):
        return PAGE, "text/html; charset=utf-8"
    match = ASSET_PATH.fullmatch(path)
    if match:
        file = DIRECTORY / "src" / "assets" / match[1]
        return file, ASSET_TYPES[file.suffix]
    return None


class PreviewHandler(BaseHTTPRequestHandler):
    timeout = 10

    def do_GET(self):
        resource = web_file(self.path.partition("?")[0])
        if resource is None:
            self.send_error(404)
            return
        path, mime = resource
        try:
            if path.resolve() != path or not path.is_file():
                self.send_error(404)
                return
            content = path.read_bytes()
        except (OSError, RuntimeError):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(content)

    do_HEAD = do_GET


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=5818, help="Local HTTP port")
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), PreviewHandler) as server:
        print(f"Именно → http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
