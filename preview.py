"""
=====================================================================
RSR PHOTOGRAPHY: local preview
---------------------------------------------------------------------
Since MK-6, the page is a template (index.html) filled in from the
content file (_data/site.yml). GitHub Pages does that automatically,
but double-clicking index.html on your own computer would just show
the raw {{ ... }} tags. This script fills in the template the same way
and opens the result in your browser.

ONE-TIME SETUP (in a terminal):
    pip install python-liquid pyyaml

EVERY TIME YOU WANT A PREVIEW (in a terminal, inside this folder):
    python preview.py
Then refresh the browser after you save a change. Press Ctrl+C in
the terminal to stop.
=====================================================================
"""

import http.server
import pathlib
import shutil
import socketserver
import sys
import threading
import webbrowser

try:
    import yaml
    from liquid import Environment
except ImportError:
    sys.exit("Missing tools. Run this once first:  pip install python-liquid pyyaml")

HERE = pathlib.Path(__file__).resolve().parent   # this folder
OUT = HERE / "_site"                              # where the finished page goes
PORT = 8000


def build():
    """Fill in index.html from _data/*.yml and copy everything into _site/."""
    # 1. Load every file in _data/ (site.yml → site.data.site, like GitHub Pages does)
    data = {f.stem: yaml.safe_load(f.read_text(encoding="utf-8")) for f in (HERE / "_data").glob("*.yml")}

    # 2. Read the template and drop the "---" lines at the top
    source = (HERE / "index.html").read_text(encoding="utf-8")
    if source.startswith("---"):
        source = source.split("---", 2)[2]

    # 3. Fill it in
    env = Environment()
    # (newer versions of python-liquid call it "parse", older ones "from_string")
    template = env.parse(source) if hasattr(env, "parse") else env.from_string(source)
    html = template.render({"site": {"data": data}})

    # 4. Write the finished site: the page plus the css, js and images folders
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    (OUT / "index.html").write_text(html, encoding="utf-8")
    for folder in ("css", "js", "images"):
        shutil.copytree(HERE / folder, OUT / folder)


class Handler(http.server.SimpleHTTPRequestHandler):
    """Serves _site/, rebuilding the page each time it's loaded so saved changes show up."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(OUT), **kwargs)

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            try:
                build()
            except Exception as e:   # show template/content mistakes in the browser
                self.send_response(500)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.end_headers()
                self.wfile.write(f"Preview error (check _data/site.yml or index.html):\n\n{e}".encode())
                return
        super().do_GET()

    def log_message(self, *args):   # keep the terminal quiet
        pass


if __name__ == "__main__":
    build()
    url = f"http://localhost:{PORT}/"
    print(f"Preview running at {url}  (Ctrl+C to stop)")
    threading.Timer(1, lambda: webbrowser.open(url)).start()
    with socketserver.TCPServer(("", PORT), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")
