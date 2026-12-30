"""Build the public Vercel output from seeded content. Never open a preview database."""
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json, os, re, secrets, shutil
from hashlib import sha256

ROOT = Path(__file__).resolve().parent
ORIGIN = "https://www.projectorylabs.in"
OUT = ROOT.parent / "public"
FORM = "https://formspree.io/f/mvgrddpr"

def export(tmp):
    for key in ("DATABASE_URL", "CALENDAR_URL", "SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD"):
        os.environ.pop(key, None)
    os.environ.update(DJANGO_SETTINGS_MODULE="config.settings", DATA_DIR=tmp,
                      LIVE="1", SITE_URL=ORIGIN, SECRET_KEY=secrets.token_urlsafe(60))
    import django
    django.setup()
    from django.core.management import call_command
    from django.test import Client
    from django.conf import settings
    from django.db import connections
    settings.EXPORTING = True
    settings.STATIC_ROOT = ROOT / "assets"
    assert Path(settings.DATABASES["default"]["NAME"]).parent == Path(tmp)
    for cmd in ("migrate", "createcachetable", "seed"):
        call_command(cmd, interactive=False, verbosity=0) if cmd=="migrate" else call_command(cmd,verbosity=0)
    client = Client(HTTP_HOST=urlsplit(ORIGIN).netloc)
    stage = Path(tmp)/"public"
    stage.mkdir()
    def request(path, expected=200):
        response = client.get(path, secure=True)
        assert response.status_code == expected, (response.status_code, path)
        return response.content.decode()
    for file in ("robots.txt","sitemap.xml","feed.xml"):
        (stage/file).write_text(request("/"+file))
    sitemap=ElementTree.parse(stage/"sitemap.xml")
    routes=[urlsplit(node.text).path for node in sitemap.findall(".//{*}loc")]
    # Supporting browsers fetch a page when a visitor points at its link, so it opens at once.
    prefetch='<script type="speculationrules">'+json.dumps({"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]})+'</script>'
    def write(path,html):
        html=html.replace('</head>', '<script defer src="/static/analytics.js"></script>\n'+prefetch+'\n</head>')
        if path=="/contact/":
            html=re.sub(r'<input[^>]+name="csrfmiddlewaretoken"[^>]*>', '', html)
            html=html.replace('name="company_url"', 'name="_gotcha"')
            html=html.replace('name="brief"', 'name="message"')
            html=html.replace('id="enquiry">',f'id="enquiry" action="{FORM}" data-delivery><input type="hidden" name="_subject" value="Projectory Labs project enquiry">')
            html=html.replace('<button class="btn">Send enquiry</button>', '<button type="submit" class="btn">Send enquiry</button><p id="delivery" role="status" tabindex="-1"></p>')
            html=html.replace('</body>', '<script defer src="/static/delivery.js"></script></body>')
            assert FORM in html and 'name="message"' in html and 'id="delivery"' in html
        for forbidden in ("csrfmiddlewaretoken","localhost:","preview.chatgpt.site","/admin/",'name="document"'):
            assert forbidden not in html,(path,forbidden)
        dest=stage/path.lstrip("/")
        if path.endswith("/"):
            dest=dest/"index.html"
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_text("\n".join(line.rstrip() for line in html.splitlines())+"\n")
    for route in routes:
        write(route,request(route))
    write("/404.html",request("/404.html",404))
    shutil.copyfile(stage/"terms/index.html",stage/"tnc.html")
    for asset in (ROOT/"assets").rglob("*"):
        if asset.is_file() and asset.suffix in {".html",".css",".js",".png",".woff2",".txt",".webp",".svg"}:
            target=stage/"static"/asset.relative_to(ROOT/"assets")
            target.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(asset,target)
    shutil.copyfile(ROOT/"assets/favicon.ico",stage/"favicon.ico")
    # Version matching iframe documents, their JS, and local visuals as one release.
    # An older cached script must not attach itself to newer calendar markup.
    digest = sha256()
    for path in sorted((stage / "static").rglob("*")):
        if path.is_file():
            digest.update(path.relative_to(stage).as_posix().encode())
            digest.update(path.read_bytes())
    revision = "?v=" + digest.hexdigest()[:12]
    local_assets = re.compile(r'((?:src|href|data-full)="(?!https?:)[^"?]+?\.(?:webp|css|js|png|svg|woff2|html))(?:\?v=[^"]*)?"')
    responsive = re.compile(r'srcset="[^"]+"')
    # The font URL in CSS must match the preload in the page, or browsers fetch it twice.
    css_assets = re.compile(r'url\(([^)"\'?:]+\.(?:webp|svg|woff2))\)')
    for path in stage.rglob("*.css"):
        path.write_text(css_assets.sub(lambda m: f"url({m[1]}{revision})", path.read_text()))
    for path in stage.rglob("*.html"):
        html = local_assets.sub(lambda m: m[1] + revision + '"', path.read_text())
        html = responsive.sub(lambda m: m[0].replace(".webp", ".webp" + revision), html)
        path.write_text(html.replace('data-revision=""', f'data-revision="{revision}"'))
    connections.close_all()
    shutil.copytree(stage,OUT,dirs_exist_ok=True)
    print(f"Exported {len(routes)} public routes, 404 and legacy terms")

if __name__=="__main__":
    with TemporaryDirectory() as temp:
        export(temp)
