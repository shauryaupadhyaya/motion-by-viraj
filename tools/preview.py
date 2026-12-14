#!/usr/bin/env python3
"""Preview the built site on your own computer (nothing is published).

    python3 tools/preview.py

Opens http://127.0.0.1:8000 in your browser. Press Ctrl+C in the terminal to stop.
Only this computer can see it. It serves dist/, so run `npm run build` first.
For live editing use `npm run dev` instead (port 5173).
"""
import functools
import http.server
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "dist"
PORT = 8000


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):                      # always show the latest build when you refresh
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):               # keep the terminal quiet
        pass

    def send_head(self):
        # pages live in the app, not on disk: unknown paths get the single page
        path = self.translate_path(self.path)
        if not Path(path).exists():
            self.path = "/index.html"
        return super().send_head()


def main():
    if not (ROOT / "index.html").is_file():
        raise SystemExit(
            "No build found. Run `npm run build` first (or use `npm run dev`)."
        )
    handler = functools.partial(NoCache, directory=str(ROOT))
    for port in range(PORT, PORT + 20):
        try:
            server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
            break
        except OSError:
            continue
    else:
        raise SystemExit("Could not find a free port.")
    url = f"http://127.0.0.1:{server.server_address[1]}/"
    print(f"Previewing the built MOTION by Viraj site at {url}")
    print("Run `npm run build` again after changes. Press Ctrl+C to stop.")
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
