"""Дневники: кинодневник и читательский дневник на своём сервере."""
import base64
import hashlib
import hmac
import json
import os
import re
import sqlite3
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from html import escape
from pathlib import Path

from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import (FileResponse, HTMLResponse, JSONResponse,
                                 RedirectResponse, Response)
from starlette.routing import Route

HERE = Path(__file__).parent
DB_PATH = os.environ.get("DB_PATH", str(HERE / "dnevnik.db"))
SECRET = os.environ.get("SECRET", "dev-secret").encode()
PASSWORD_HASH = os.environ.get("PASSWORD_HASH", "")  # salt$hex(scrypt)
COOKIE = "dn_auth"
COOKIE_AGE = 400 * 24 * 3600


# ---------- db ----------
def db():
    c = sqlite3.connect(DB_PATH, timeout=10)
    c.row_factory = sqlite3.Row
    return c


def init_db():
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS kv(name TEXT PRIMARY KEY, value TEXT NOT NULL, updated REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS books(id TEXT PRIMARY KEY, data TEXT NOT NULL, updated REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, value TEXT, ts REAL);
        """)


def kv_get(name):
    with db() as c:
        r = c.execute("SELECT value FROM kv WHERE name=?", (name,)).fetchone()
    return json.loads(r["value"]) if r else None


def kv_set(name, value):
    s = json.dumps(value, ensure_ascii=False)
    now = time.time()
    with db() as c:
        c.execute("INSERT INTO kv VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET value=excluded.value, updated=excluded.updated",
                  (name, s, now))
        # снимок раз в час — можно откатиться, если что-то пошло не так
        last = c.execute("SELECT ts FROM history WHERE name=? ORDER BY id DESC LIMIT 1", (name,)).fetchone()
        if not last or now - last["ts"] > 3600:
            c.execute("INSERT INTO history(name,value,ts) VALUES(?,?,?)", (name, s, now))
            c.execute("DELETE FROM history WHERE name=? AND id NOT IN (SELECT id FROM history WHERE name=? ORDER BY id DESC LIMIT 200)", (name, name))


def kv_put(name, value):
    """Запись без снимков в history — для служебных данных (режиссёры, цели)."""
    with db() as c:
        c.execute("INSERT INTO kv VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET value=excluded.value, updated=excluded.updated",
                  (name, json.dumps(value, ensure_ascii=False), time.time()))


def fkey(title, year):
    """Ключ фильма — такой же считает kino.html (fkey)."""
    t = re.sub(r"\s+", " ", str(title or "").lower().replace("ё", "е")).strip()
    try:
        y = str(int(year)) if year else ""
    except (TypeError, ValueError):
        y = ""
    return t + "|" + y


def row_year(x):
    return x[2] if len(x) > 2 else None


# ---------- даты просмотра для уже оценённых фильмов ----------
def migrate_dates():
    """Один раз: фильмам, которые появились в оценках после переноса, ставит
    примерную дату просмотра — по первому часовому снимку в history, где они есть."""
    if kv_get("mig_dates_v1"):
        return
    k = kv_get("kino")
    n = 0
    if k and k.get("rated"):
        with db() as c:
            rows = c.execute("SELECT value, ts FROM history WHERE name='kino' ORDER BY id").fetchall()
        base, first = None, {}
        for r in rows:
            try:
                keys = {fkey(x[0], row_year(x)) for x in json.loads(r["value"]).get("rated", [])}
            except Exception:
                continue
            if base is None:
                base = keys  # первый снимок — это перенос из Кинопоиска, дат у него нет
                continue
            for key in keys - base:
                first.setdefault(key, r["ts"])
        for x in k["rated"]:
            if len(x) > 5 and x[5]:
                continue
            ts = first.get(fkey(x[0], row_year(x)))
            if ts:
                while len(x) < 5:
                    x.append(None)
                x[5:6] = [time.strftime("%Y-%m-%d", time.localtime(ts))]
                n += 1
        if n:
            kv_set("kino", {"v": int(k.get("v", 0)) + 1, "rated": k["rated"], "watch": k.get("watch", [])})
    kv_put("mig_dates_v1", {"n": n, "ts": time.time()})


# ---------- режиссёры и страны из Wikidata ----------
WD_API = "https://www.wikidata.org/w/api.php?"
WD_UA = "dnevnik/1.0 (personal film diary; https://dnevnik.ivansereda.fr)"
COUNTRY_SHORT = {"Соединённые Штаты Америки": "США", "Союз Советских Социалистических Республик": "СССР",
                 "Соединённое Королевство": "Великобритания", "Российская Советская Федеративная Социалистическая Республика": "РСФСР"}
META = {"running": False, "done": 0, "total": 0, "found": 0, "error": ""}
META_LOCK = threading.Lock()


def wd_get(params, tries=6):
    url = WD_API + urllib.parse.urlencode({**params, "format": "json", "maxlag": "5"})
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": WD_UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=25) as r:
                d = json.load(r)
            if (d.get("error") or {}).get("code") == "maxlag":
                time.sleep(5)
                continue
            return d
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504):
                ra = e.headers.get("Retry-After") or ""
                time.sleep(int(ra) if ra.isdigit() else 5 * (i + 1))
                continue
            return {}
        except Exception:
            time.sleep(3 * (i + 1))
    raise RuntimeError("Википедия (Wikidata) сейчас не отвечает, попробуйте позже")


def wd_ids(e, prop):
    out = []
    for c in (e.get("claims") or {}).get(prop, []):
        v = (c.get("mainsnak") or {}).get("datavalue", {}).get("value")
        if isinstance(v, dict) and v.get("id"):
            out.append(v["id"])
    return out


def wd_years(e):
    out = []
    for c in (e.get("claims") or {}).get("P577", []):
        t = str(((c.get("mainsnak") or {}).get("datavalue") or {}).get("value", {}).get("time", ""))
        if t[1:5].isdigit():
            out.append(int(t[1:5]))
    return out


def wd_find(title, orig, year):
    """Ищет фильм: сначала по оригинальному названию, потом по русскому.
    Кандидаты — только элементы с режиссёром (P57), год выхода ±1."""
    for q in dict.fromkeys(x for x in (orig, title) if x):
        q = re.sub(r"[^\w\s'-]+", " ", q).strip()
        if not q:
            continue
        hits = ((wd_get({"action": "query", "list": "search", "srsearch": q + " haswbstatement:P57", "srlimit": 6})
                 .get("query") or {}).get("search") or [])
        ids = [h["title"] for h in hits if str(h.get("title", "")).startswith("Q")]
        if not ids:
            continue
        ents = wd_get({"action": "wbgetentities", "ids": "|".join(ids), "props": "claims"}).get("entities") or {}
        for i in ids:
            e = ents.get(i) or {}
            ys = wd_years(e)
            if (not year and ys) or (year and any(abs(y - year) <= 1 for y in ys)):
                return i, wd_ids(e, "P57"), wd_ids(e, "P495")
    return None


def wd_labels(ids):
    out = {}
    for n in range(0, len(ids), 50):
        ents = wd_get({"action": "wbgetentities", "ids": "|".join(ids[n:n + 50]), "props": "labels",
                       "languages": "ru|en"}).get("entities") or {}
        for i, e in ents.items():
            lab = (e.get("labels") or {})
            name = (lab.get("ru") or lab.get("en") or {}).get("value") or i
            out[i] = COUNTRY_SHORT.get(name, name)
    return out


def meta_save(films, labels):
    """Добавляет найденное, не трогая то, что вы поправили руками."""
    with META_LOCK:
        cur = kv_get("kino_meta") or {}
        cf, cl = cur.setdefault("films", {}), cur.setdefault("labels", {})
        for k, v in films.items():
            if not (cf.get(k) or {}).get("m"):
                cf[k] = v
        cl.update(labels)
        kv_put("kino_meta", cur)


def meta_worker(retry):
    try:
        meta = kv_get("kino_meta") or {}
        known, labels = meta.get("films") or {}, dict(meta.get("labels") or {})
        k = kv_get("kino") or {}
        todo, seen = [], set()
        for x in (k.get("rated") or []) + (k.get("watch") or []):
            key = fkey(x[0], row_year(x))
            old = known.get(key)
            if key in seen or (old and (old.get("q") or old.get("m") or not retry)):
                continue
            seen.add(key)
            todo.append(x)
        META.update(done=0, total=len(todo), found=0, error="")
        batch = {}
        for n, x in enumerate(todo, 1):
            try:
                y = int(row_year(x)) if row_year(x) else None
            except (TypeError, ValueError):
                y = None
            hit = wd_find(x[0], x[1] if len(x) > 1 else "", y)
            rec = {"t": int(time.time())}
            if hit:
                qid, dirs, ctys = hit
                need = [i for i in dict.fromkeys(dirs + ctys) if i not in labels]
                if need:
                    labels.update(wd_labels(need))
                rec.update(q=qid, d=[labels.get(i, i) for i in dirs][:4], c=[labels.get(i, i) for i in ctys][:4])
                META["found"] += 1
            batch[fkey(x[0], y)] = rec
            META["done"] = n
            if len(batch) >= 10:
                meta_save(batch, labels)
                batch = {}
            time.sleep(0.4)
        meta_save(batch, labels)
    except Exception as e:  # сеть, лимиты Wikidata — покажем на странице
        META["error"] = str(e)
    finally:
        META["running"] = False


def meta_status():
    return {k: META[k] for k in ("running", "done", "total", "found", "error")}


# ---------- итоги года ----------
def books_all():
    with db() as c:
        return [json.loads(r["data"]) for r in c.execute("SELECT data FROM books")]


# ---------- auth ----------
def check_password(pw: str) -> bool:
    if not PASSWORD_HASH or "$" not in PASSWORD_HASH:
        return False
    salt, want = PASSWORD_HASH.split("$", 1)
    got = hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1).hex()
    return hmac.compare_digest(got, want)


def make_token():
    ts = str(int(time.time()))
    return ts + "." + hmac.new(SECRET, ts.encode(), hashlib.sha256).hexdigest()


def authed(req: Request) -> bool:
    t = req.cookies.get(COOKIE, "")
    if "." not in t:
        return False
    ts, sig = t.split(".", 1)
    good = hmac.new(SECRET, ts.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, good) and ts.isdigit() and time.time() - int(ts) < COOKIE_AGE


def guard(fn):
    async def w(req):
        if not authed(req):
            if req.url.path.startswith("/api/"):
                return JSONResponse({"error": "auth"}, 401)
            return RedirectResponse("/login?next=" + req.url.path, 303)
        return await fn(req)
    return w


HEAD = """<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#14110f">
<link rel="icon" href="/static/icon-192.png"><link rel="apple-touch-icon" href="/static/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Дневники">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">"""

PAGE_CSS = """<style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#14110f;color:#f1ebe4;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:max(24px,env(safe-area-inset-top)) 20px 40px}
h1{font:600 34px/1.1 Georgia,serif;margin:0;letter-spacing:-.01em}
.sub{color:#a99d90;margin:-18px 0 0;font-size:15px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%;max-width:520px}
.tile{display:flex;flex-direction:column;gap:8px;padding:22px 18px;border-radius:16px;text-decoration:none;color:inherit;min-height:150px;justify-content:flex-end}
.tile .e{font-size:34px;line-height:1}.tile b{font:600 21px Georgia,serif}.tile span{font-size:13px;opacity:.8}
.kino{background:linear-gradient(160deg,#3a2418,#1f1511);border:1px solid #4d3224}
.books{background:linear-gradient(160deg,#16362a,#0f2a1f);border:1px solid #2a4d3e}
.itogi{grid-column:1/-1;min-height:96px;background:linear-gradient(160deg,#3b3016,#211b0e);border:1px solid #5a4a22}
form{display:flex;flex-direction:column;gap:12px;width:100%;max-width:320px}
input{font:inherit;padding:12px 14px;border-radius:10px;border:1px solid #3a332d;background:#1d1916;color:inherit}
button{font:inherit;font-weight:600;padding:12px;border-radius:10px;border:0;background:#e8b04b;color:#1d1408;cursor:pointer}
.err{color:#f08a78;font-size:14px;margin:0}.foot{font-size:13px;color:#7d7268}.foot a{color:#a99d90}
</style>"""


async def login(req: Request):
    err = ""
    nxt = req.query_params.get("next", "/")
    if not nxt.startswith("/") or nxt.startswith("//"):
        nxt = "/"
    if req.method == "POST":
        form = await req.form()
        if check_password(str(form.get("password", ""))):
            r = RedirectResponse(nxt, 303)
            r.set_cookie(COOKIE, make_token(), max_age=COOKIE_AGE, httponly=True, secure=req.url.scheme == "https", samesite="lax")
            return r
        time.sleep(1)
        err = '<p class="err">Неверный пароль</p>'
    return HTMLResponse(f"""<!doctype html><html lang="ru"><head>{HEAD}<title>Вход — Дневники</title>{PAGE_CSS}</head><body>
<h1>Дневники</h1><form method="post"><input type="password" name="password" placeholder="Пароль" autofocus autocomplete="current-password">
{err}<button>Войти</button></form></body></html>""")


async def logout(req):
    r = RedirectResponse("/login", 303)
    r.delete_cookie(COOKIE)
    return r


@guard
async def home(req):
    k = kv_get("kino") or {}
    with db() as c:
        nb = c.execute("SELECT COUNT(*) n FROM books").fetchone()["n"]
    nk = len(k.get("rated", []))
    empty = "" if (nk or nb) else '<p class="foot">Данных пока нет — <a href="/import">перенести из Claude</a></p>'
    return HTMLResponse(f"""<!doctype html><html lang="ru"><head>{HEAD}<title>Дневники</title>{PAGE_CSS}</head><body>
<h1>Дневники</h1><p class="sub">Иван · Ницца</p>
<div class="grid">
<a class="tile kino" href="/kino"><span class="e">🎬</span><b>Кино</b><span>{nk} оценок · {len(k.get('watch', []))} в планах</span></a>
<a class="tile books" href="/books"><span class="e">📚</span><b>Книги</b><span>{nb} книг</span></a>
<a class="tile itogi" href="/itogi"><span class="e">📊</span><b>Итоги {date.today().year}</b><span>цели, лучшее за год, режиссёры и авторы</span></a>
</div>{empty}
<p class="foot"><a href="/export">Скачать копию</a> · <a href="/import">Импорт</a> · <a href="/logout">Выйти</a></p>
<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');</script></body></html>""")


# ---------- shims: подменяют window.claude из артефактов ----------
HOME_LINK = """<a href="/" id="dn-home" aria-label="Все дневники" style="position:fixed;z-index:50;left:max(10px,env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));width:40px;height:40px;border-radius:20px;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;text-decoration:none;font:18px sans-serif;backdrop-filter:blur(6px)">⌂</a>"""

KINO_SHIM = """<script>
(function(){
  let ver = __VER__;
  function bar(msg){let b=document.getElementById('dn-bar');if(!b){b=document.createElement('div');b.id='dn-bar';
    b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:60;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#b8432f;color:#fff;font:14px sans-serif;text-align:center;cursor:pointer';
    b.onclick=()=>location.reload();document.body.appendChild(b);}b.textContent=msg;}
  window.claude = {use: async (cap) => cap === 'artifact' ? {
    publish: async (html) => {
      const m = html.match(/<script id="kp-data" type="application\\/json">([\\s\\S]*?)<\\/script>/);
      if (!m) throw new Error('no data');
      const data = JSON.parse(m[1]);
      const r = await fetch('/api/kino', {method:'PUT', headers:{'Content-Type':'application/json','X-Base':String(ver)}, body: JSON.stringify(data)});
      if (r.status === 409) { bar('Список изменился на другом устройстве — нажмите, чтобы обновить'); const e=new Error('conflict'); e.code='conflict'; throw e; }
      if (r.status === 401) { location.href='/login?next=/kino'; return; }
      if (!r.ok) throw new Error('save failed');
      ver = (await r.json()).v;
    }} : null};
  // пришли с другого устройства — подтянуть свежие данные
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    try { const r = await fetch('/api/kino/ver'); const j = await r.json(); if (j.v > ver) location.reload(); } catch(e){}
  });
  try { localStorage.removeItem('kp-local'); } catch(e){}
})();
</script>"""

BOOKS_SHIM = """<script>
(function(){
  const subs = [];
  let cache = {};
  async function pull(){
    const r = await fetch('/api/books');
    if (r.status === 401) { location.href='/login?next=/books'; return; }
    if (!r.ok) throw new Error('load failed');
    cache = await r.json();
    const snap = {docs: Object.entries(cache).map(([id,d]) => ({id, data: () => d}))};
    subs.forEach(([ok]) => ok(snap));
  }
  async function send(method, id, body){
    const r = await fetch('/api/books/' + encodeURIComponent(id), {method, headers:{'Content-Type':'application/json'}, body: body && JSON.stringify(body)});
    if (!r.ok) throw new Error('Сервер не ответил (' + r.status + ')');
    pull().catch(()=>{});
  }
  window.claude = {use: async (cap) => cap === 'db' ? {
    collection: (name) => ({
      doc: (id) => ({ set: (d) => send('PUT', id, d), delete: () => send('DELETE', id) }),
      onSnapshot: (ok, bad) => { subs.push([ok, bad]); pull().catch(e => bad && bad(e)); }
    })
  } : null};
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull().catch(()=>{}); });
  setInterval(() => { if (document.visibilityState === 'visible') pull().catch(()=>{}); }, 30000);
})();
</script>"""

PWA_HEAD = """<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/static/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">"""


def inject(html: str, shim: str, theme: str) -> str:
    head = PWA_HEAD + f'<meta name="theme-color" content="{theme}">'
    html = html.replace("</head>", head + "</head>", 1)
    # шим должен выполниться раньше кода артефакта
    i = html.find("<script", html.find("<body"))
    return html[:i] + shim + HOME_LINK + html[i:]


@guard
async def kino_page(req):
    tpl = (HERE / "kino.html").read_text()
    data = kv_get("kino") or {"v": 0, "rated": [], "watch": []}
    blob = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
    html = tpl.replace("__KP_DATA__", blob, 1)
    films = (kv_get("kino_meta") or {}).get("films") or {}
    html = html.replace("__KP_META__", json.dumps({"films": films, "status": meta_status()}, ensure_ascii=False).replace("<", "\\u003c"), 1)
    html = inject(html, KINO_SHIM.replace("__VER__", str(int(data.get("v", 0)))), "#ece4f7")
    return HTMLResponse(html, headers={"Cache-Control": "no-store"})


@guard
async def books_page(req):
    html = inject((HERE / "books.html").read_text(), BOOKS_SHIM, "#0f2a1f")
    return HTMLResponse(html, headers={"Cache-Control": "no-store"})


# ---------- api ----------
def valid_kino(d):
    return isinstance(d, dict) and isinstance(d.get("rated"), list) and isinstance(d.get("watch"), list)


@guard
async def api_kino(req):
    if req.method == "GET":
        return JSONResponse(kv_get("kino") or {"v": 0, "rated": [], "watch": []})
    d = await req.json()
    if not valid_kino(d):
        return JSONResponse({"error": "bad data"}, 400)
    cur = kv_get("kino") or {"v": 0}
    base = int(req.headers.get("X-Base", "-1"))
    if base != int(cur.get("v", 0)):
        return JSONResponse({"error": "conflict", "v": cur.get("v", 0)}, 409)
    d = {"v": int(cur.get("v", 0)) + 1, "rated": d["rated"], "watch": d["watch"]}
    kv_set("kino", d)
    return JSONResponse({"v": d["v"]})


@guard
async def api_kino_ver(req):
    return JSONResponse({"v": (kv_get("kino") or {}).get("v", 0)})


@guard
async def api_meta(req):
    if req.method == "PUT":  # ручная правка режиссёра и страны
        d = await req.json()
        key = str(d.get("key", ""))[:300]
        clean = lambda v: [s.strip()[:80] for s in (v if isinstance(v, list) else []) if isinstance(s, str) and s.strip()][:4]
        if "|" not in key:
            return JSONResponse({"error": "bad key"}, 400)
        with META_LOCK:
            cur = kv_get("kino_meta") or {}
            f = cur.setdefault("films", {})
            f[key] = {**(f.get(key) or {}), "d": clean(d.get("d")), "c": clean(d.get("c")), "m": 1, "t": int(time.time())}
            kv_put("kino_meta", cur)
        return JSONResponse({"ok": True, "film": f[key]})
    return JSONResponse({"films": (kv_get("kino_meta") or {}).get("films") or {}, "status": meta_status()})


@guard
async def api_meta_fill(req):
    retry = req.query_params.get("retry") == "1"
    with META_LOCK:
        if not META["running"]:
            META.update(running=True, done=0, total=0, found=0, error="")
            threading.Thread(target=meta_worker, args=(retry,), daemon=True).start()
    return JSONResponse(meta_status())


@guard
async def api_meta_status(req):
    return JSONResponse(meta_status())


BOOK_FIELDS = {"title", "author", "status", "rating", "dateRead", "note", "added"}


def clean_book(d):
    if not isinstance(d, dict) or not str(d.get("title", "")).strip():
        return None
    return {k: d.get(k, "" if k != "rating" else 0) for k in BOOK_FIELDS}


@guard
async def api_books(req):
    with db() as c:
        rows = c.execute("SELECT id,data FROM books").fetchall()
    return JSONResponse({r["id"]: json.loads(r["data"]) for r in rows})


@guard
async def api_book(req):
    bid = req.path_params["id"]
    if not re.fullmatch(r"[\w-]{1,64}", bid):
        return JSONResponse({"error": "bad id"}, 400)
    with db() as c:
        if req.method == "DELETE":
            c.execute("DELETE FROM books WHERE id=?", (bid,))
        else:
            d = clean_book(await req.json())
            if not d:
                return JSONResponse({"error": "bad data"}, 400)
            c.execute("INSERT INTO books VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated=excluded.updated",
                      (bid, json.dumps(d, ensure_ascii=False), time.time()))
    return JSONResponse({"ok": True})


ITOGI_CSS = """<style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#14110f;color:#f1ebe4;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
padding:max(20px,env(safe-area-inset-top)) 16px calc(70px + env(safe-area-inset-bottom))}
main{max-width:640px;margin:0 auto}
h1{font:600 34px/1.1 Georgia,serif;margin:6px 0 4px}h2{font:600 21px/1.2 Georgia,serif;margin:30px 0 10px}
.nav{display:flex;gap:8px;flex-wrap:wrap;font-size:14px}.nav a{color:#a99d90;text-decoration:none;padding:3px 10px;border:1px solid #3a332d;border-radius:99px}
.nav a.on{background:#e8b04b;color:#1d1408;border-color:#e8b04b}
.lede{color:#a99d90;font-size:14px;margin:4px 0 0}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}
.card{border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:6px;min-width:0}
.card.k{background:linear-gradient(160deg,#3a2418,#1f1511);border:1px solid #4d3224}
.card.b{background:linear-gradient(160deg,#16362a,#0f2a1f);border:1px solid #2a4d3e}
.card .n{font:600 40px/1 Georgia,serif}.card .s{font-size:13px;color:#d6cabd}
.trk{height:8px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}.fill{height:100%;background:#e8b04b;border-radius:4px}
.goal{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px;font-size:14px;color:#a99d90}
.goal input{width:74px;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid #3a332d;background:#1d1916;color:inherit}
.goal button{font:inherit;font-weight:600;padding:6px 12px;border-radius:8px;border:0;background:#e8b04b;color:#1d1408;cursor:pointer}
ol{list-style:none;margin:0;padding:0;border:1px solid #2c2622;border-radius:14px;overflow:hidden;background:#1a1613}
li{display:grid;grid-template-columns:38px 1fr auto;gap:10px;align-items:center;padding:9px 12px;border-top:1px solid #2c2622}
li:first-child{border-top:0}li .sc{font:700 15px ui-monospace,Menlo,monospace;text-align:center;border-radius:7px;padding:5px 0;background:#2f9e44;color:#fff}
li .sc.y{background:#3a332d}li b{font-weight:600;display:block;overflow-wrap:anywhere}li small{color:#a99d90;font-size:13px;display:block}
li .v{font:500 13px ui-monospace,Menlo,monospace;color:#a99d90;white-space:nowrap}
.bars{display:flex;flex-direction:column;gap:6px;border:1px solid #2c2622;border-radius:14px;padding:14px;background:#1a1613}
.bar{display:grid;grid-template-columns:minmax(0,130px) 1fr 70px;gap:10px;align-items:center;font-size:14px}
.bar span:first-child{overflow-wrap:anywhere;line-height:1.25}.bar .v{text-align:right;font:500 13px ui-monospace,Menlo,monospace;color:#a99d90}
.mo{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;height:120px;border:1px solid #2c2622;border-radius:14px;padding:12px 10px 0;background:#1a1613}
.mo div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px;font-size:11px;color:#a99d90}
.mo i{display:block;width:100%;max-width:16px;border-radius:3px 3px 0 0}.mo i.k{background:#c9773f}.mo i.b{background:#4fae80}
.leg{font-size:13px;color:#a99d90;margin-top:6px}.leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px 0 10px}
.note{font-size:14px;color:#a99d90;border:1px dashed #3a332d;border-radius:12px;padding:12px;margin-top:22px}
.note a,.foot a{color:#e8b04b}.foot{margin-top:28px;font-size:14px;color:#7d7268}
@media(max-width:420px){.card .n{font-size:32px}.bar{grid-template-columns:minmax(0,100px) 1fr 62px}}
</style>"""

MONTHS = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"]


def plural(n, a, b, c):
    m10, m100 = n % 10, n % 100
    return a if m10 == 1 and m100 != 11 else b if 2 <= m10 <= 4 and not 10 <= m100 < 20 else c


def fnum(x):
    return f"{x:.1f}".replace(".", ",")


@guard
async def itogi(req):
    goals = kv_get("goals") or {}
    this_year = date.today().year
    try:
        y = int(req.query_params.get("y", this_year))
    except ValueError:
        y = this_year
    if req.method == "POST":
        form = await req.form()
        g = {}
        for k in ("films", "books"):
            v = str(form.get(k, "")).strip()
            if v.isdigit() and 0 < int(v) < 10000:
                g[k] = int(v)
        goals[str(y)] = g
        kv_put("goals", goals)
        return RedirectResponse(f"/itogi?y={y}", 303)

    k = kv_get("kino") or {}
    rated = k.get("rated") or []
    films_meta = (kv_get("kino_meta") or {}).get("films") or {}
    ys = str(y)
    fy = [x for x in rated if len(x) > 5 and str(x[5] or "").startswith(ys)]
    undated = sum(1 for x in rated if not (len(x) > 5 and x[5]))
    bs = books_all()
    by = [b for b in bs if b.get("status") == "read" and str(b.get("dateRead") or "").startswith(ys)]
    years = sorted({int(str(x[5])[:4]) for x in rated if len(x) > 5 and x[5] and str(x[5])[:4].isdigit()}
                   | {int(str(b.get("dateRead"))[:4]) for b in bs if str(b.get("dateRead") or "")[:4].isdigit()}
                   | {this_year}, reverse=True)
    g = goals.get(ys) or {}
    meta = lambda x: films_meta.get(fkey(x[0], row_year(x))) or {}

    def card(cls, n, word, goal, avg, scale):
        h = f'<div class="card {cls}"><span class="n">{n}</span><span class="s">{word}</span>'
        if goal:
            pct = min(100, round(n / goal * 100))
            h += f'<div class="trk"><div class="fill" style="width:{pct}%"></div></div><span class="s">цель {goal} · {pct}%'
            if y == this_year and n < goal:
                days = (date(y, 12, 31) - date.today()).days + 1
                h += f' · осталось {goal - n} за {days} {plural(days, "день", "дня", "дней")}'
            h += "</span>"
        if avg is not None:
            h += f'<span class="s">средняя оценка {fnum(avg)} из {scale}</span>'
        return h + "</div>"

    fr = [x[4] for x in fy if len(x) > 4 and x[4] is not None]
    br = [b.get("rating") for b in by if b.get("rating")]
    h = f"""<!doctype html><html lang="ru"><head>{HEAD}<title>Итоги {y} — Дневники</title>{ITOGI_CSS}</head><body><main>
<div class="nav">{''.join(f'<a href="/itogi?y={yy}" class="{"on" if yy == y else ""}">{yy}</a>' for yy in years)}</div>
<h1>Итоги {y}</h1><p class="lede">Кино и книги за год{' — год ещё идёт' if y == this_year else ''}</p>
<div class="cards">{card("k", len(fy), plural(len(fy), "фильм", "фильма", "фильмов"), g.get("films"), sum(fr) / len(fr) if fr else None, 10)}
{card("b", len(by), plural(len(by), "книга", "книги", "книг"), g.get("books"), sum(br) / len(br) if br else None, 5)}</div>
<form method="post" class="goal">Цель на {y}: <input name="films" inputmode="numeric" placeholder="фильмов" value="{g.get('films', '')}" aria-label="Цель по фильмам">
<input name="books" inputmode="numeric" placeholder="книг" value="{g.get('books', '')}" aria-label="Цель по книгам"><button>Сохранить</button></form>"""

    if fy:
        top = sorted(fy, key=lambda x: -(x[4] if len(x) > 4 and x[4] is not None else -1))[:10]
        h += "<h2>Лучшие фильмы года</h2><ol>" + "".join(
            f'<li><span class="sc{"" if x[4] is not None else " y"}">{x[4] if x[4] is not None else "—"}</span><span><b>{escape(x[0])}</b>'
            f'<small>{escape(" · ".join(filter(None, [", ".join(meta(x).get("d") or []), str(x[2] or "")])))}</small></span>'
            f'<span class="v">{escape(str(x[5])[8:10] + "." + str(x[5])[5:7])}</span></li>' for x in top) + "</ol>"
    if by:
        top = sorted(by, key=lambda b: -(b.get("rating") or 0))[:10]
        h += "<h2>Лучшие книги года</h2><ol>" + "".join(
            f'<li><span class="sc{"" if b.get("rating") else " y"}">{fnum(b["rating"]).replace(",0", "") if b.get("rating") else "—"}</span>'
            f'<span><b>{escape(str(b.get("title", "")))}</b><small>{escape(str(b.get("author") or ""))}</small></span><span class="v"></span></li>' for b in top) + "</ol>"

    def ranking(title, counts, scores, lede, n=8):
        rows = sorted(counts.items(), key=lambda kv: (-kv[1], -(sum(scores[kv[0]]) / len(scores[kv[0]]) if scores[kv[0]] else 0)))[:n]
        if not rows:
            return ""
        mx = rows[0][1]
        return f"<h2>{title}</h2><p class=\"lede\" style=\"margin:-4px 0 10px\">{lede}</p><div class=\"bars\">" + "".join(
            f'<div class="bar"><span>{escape(name)}</span><span class="trk"><span class="fill" style="display:block;width:{c / mx * 100:.0f}%"></span></span>'
            f'<span class="v">{c}{" · " + fnum(sum(scores[name]) / len(scores[name])) if scores[name] else ""}</span></div>' for name, c in rows) + "</div>"

    for title, field in (("Режиссёры года", "d"), ("Страны года", "c")):
        counts, scores = {}, {}
        for x in fy:
            for name in meta(x).get(field) or []:
                counts[name] = counts.get(name, 0) + 1
                scores.setdefault(name, [])
                if len(x) > 4 and x[4] is not None:
                    scores[name].append(x[4])
        h += ranking(title, counts, scores, "Сколько фильмов и средняя оценка")
    counts, scores = {}, {}
    for b in by:
        a = str(b.get("author") or "").strip()
        if a:
            counts[a] = counts.get(a, 0) + 1
            scores.setdefault(a, [])
            if b.get("rating"):
                scores[a].append(b["rating"])
    h += ranking("Авторы года", counts, scores, "Сколько книг и средняя оценка")

    if fy or by:
        mk, mb = [0] * 12, [0] * 12
        mon = lambda d: int(str(d)[5:7]) - 1 if str(d)[5:7].isdigit() and 1 <= int(str(d)[5:7]) <= 12 else None
        for x in fy:
            if mon(x[5]) is not None:
                mk[mon(x[5])] += 1
        for b in by:
            if mon(b["dateRead"]) is not None:
                mb[mon(b["dateRead"])] += 1
        mx = max(mk + mb) or 1
        h += "<h2>По месяцам</h2><div class=\"mo\">" + "".join(
            f'<div><i class="k" style="height:{mk[i] / mx * 80:.0f}px" title="{mk[i]} фильмов"></i><i class="b" style="height:{mb[i] / mx * 80:.0f}px" title="{mb[i]} книг"></i>{MONTHS[i]}</div>'
            for i in range(12)) + '</div><div class="leg"><i style="background:#c9773f"></i>фильмы<i style="background:#4fae80"></i>книги</div>'

    if undated:
        h += (f'<p class="note">{undated} {plural(undated, "фильм", "фильма", "фильмов")} без даты просмотра — в итоги они не попали. '
              'Дата ставится сама, когда вы оцениваете фильм. Старым фильмам её можно указать в карточке: '
              '<a href="/kino">Кино</a> → нажмите на фильм → «Дата просмотра».</p>')
    if fy and not any(meta(x).get("d") for x in fy):
        h += '<p class="note">Режиссёров и страны ещё не нашли. Откройте <a href="/kino">Кино</a> → «Статистика» → «Найти режиссёров и страны».</p>'
    h += '<p class="foot"><a href="/">← Все дневники</a></p></main></body></html>'
    return HTMLResponse(h, headers={"Cache-Control": "no-store"})


@guard
async def export(req):
    with db() as c:
        books = {r["id"]: json.loads(r["data"]) for r in c.execute("SELECT id,data FROM books")}
    blob = json.dumps({"format": "dnevnik-1", "kino": kv_get("kino"), "books": books,
                       "kino_meta": kv_get("kino_meta"), "goals": kv_get("goals")}, ensure_ascii=False)
    name = time.strftime("dnevnik-%Y-%m-%d.json")
    return Response(blob, media_type="application/json", headers={"Content-Disposition": f'attachment; filename="{name}"'})


def meta_import(films):
    """Режиссёры и страны из файла (dnevnik-meta.json): дополняет и исправляет найденное
    автоматически, но не трогает то, что вы поправили руками в карточке фильма."""
    if not isinstance(films, dict):
        return 0
    clean = lambda v: [s.strip()[:80] for s in (v if isinstance(v, list) else []) if isinstance(s, str) and s.strip()][:4]
    n = 0
    with META_LOCK:
        cur = kv_get("kino_meta") or {}
        f = cur.setdefault("films", {})
        for key, v in films.items():
            key = str(key)[:300]
            if "|" not in key or not isinstance(v, dict) or (f.get(key) or {}).get("m") == 1:
                continue
            rec = {"d": clean(v.get("d")), "c": clean(v.get("c")), "m": 2, "t": int(time.time())}
            if isinstance(v.get("q"), str) and re.fullmatch(r"Q\d+", v["q"]):
                rec["q"] = v["q"]
            f[key] = rec  # пустые списки — убрать ошибочно найденное
            n += 1
        kv_put("kino_meta", cur)
    return n


@guard
async def import_page(req):
    msg = ""
    if req.method == "POST":
        form = await req.form()
        f = form.get("file")
        try:
            d = json.loads((await f.read()).decode("utf-8"))
            assert d.get("format") == "dnevnik-1"
            nk = nb = 0
            if valid_kino(d.get("kino")):
                cur = kv_get("kino") or {"v": 0}
                k = d["kino"]
                kv_set("kino", {"v": max(int(cur.get("v", 0)), int(k.get("v", 0))) + 1, "rated": k["rated"], "watch": k["watch"]})
                nk = len(k["rated"])
            with db() as c:
                for bid, b in (d.get("books") or {}).items():
                    b = clean_book(b)
                    if b and re.fullmatch(r"[\w-]{1,64}", bid):
                        c.execute("INSERT OR REPLACE INTO books VALUES(?,?,?)", (bid, json.dumps(b, ensure_ascii=False), time.time()))
                        nb += 1
            nm = meta_import((d.get("kino_meta") or {}).get("films")) if d.get("meta_only") else 0
            msg = f'<p class="sub" style="margin:0;color:#8fd19e">Готово: фильмов с оценкой {nk}, книг {nb}, режиссёров и стран {nm}. <a href="/" style="color:inherit">На главную</a></p>'
        except Exception:
            msg = '<p class="err">Не похоже на файл дневников. Нужна копия (dnevnik-….json) или файл dnevnik-meta.json.</p>'
    return HTMLResponse(f"""<!doctype html><html lang="ru"><head>{HEAD}<title>Импорт — Дневники</title>{PAGE_CSS}</head><body>
<h1>Импорт</h1><p class="sub">Копия дневников заменит фильмы целиком и добавит/обновит книги. Файл с режиссёрами и странами (dnevnik-meta) только дополнит их.</p>
<form method="post" enctype="multipart/form-data"><input type="file" name="file" accept=".json,application/json" required>
<button>Загрузить</button>{msg}</form><p class="foot"><a href="/">← Назад</a></p></body></html>""")


# ---------- pwa ----------
MANIFEST = {
    "name": "Дневники", "short_name": "Дневники", "lang": "ru", "start_url": "/", "scope": "/",
    "display": "standalone", "background_color": "#14110f", "theme_color": "#14110f",
    "icons": [{"src": "/static/icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "/static/icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "/static/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    "shortcuts": [{"name": "Кино", "url": "/kino"}, {"name": "Книги", "url": "/books"}],
}

SW = """const C='dn-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
  // сеть первой; без сети — последняя сохранённая версия страницы (только просмотр)
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;})
    .catch(()=>caches.match(e.request)));
});"""


async def manifest(req):
    return JSONResponse(MANIFEST, media_type="application/manifest+json")


async def sw(req):
    return Response(SW, media_type="text/javascript", headers={"Cache-Control": "no-cache"})


ICONS = {
    "icon-192.png": base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAIAAADdvvtQAAAC4ElEQVR4Xu3dzU0bYRRA0SHKHiFRBiVQABuKoAtKoAuKYEMBlEBBUWQpsZQ4DtwxfiOds/bPs7h+/jwsfHF9dbnAZ3377B3hJwGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkAiIREImASAREIiASAZEIiERAJAIiERCJgEgERCIgEgGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkAiIREImASAREIiASAZEIiERAJN/TvU/j/fn2NA98xM3D27Gb/Hb38vT/N17R6/3jio/WXYz6tZ5zpbPvaEbnSmffnIwGfYRNqGdZjowxoZ5lmTLGoF/rGVLPzqFhhtSzM2SYQRuILRoR0Kj1c2gJDXnH75sw0oiA2C4BkQiIREAkAiKZ+K+MnaNXhNdSvgN+2RXhCV+4/soGIhEQiYBIBEQy9xBdzrZfZuzZ9svYQCQCIhEQiYBI5h6i17oSfdLD+FpXord7GLeBSAREIiCSuWegk55d1rLds8tabCASAZEIiERAJAIiERCJgEgERCIgEgGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkAiIREImASAREIiASAZEIiERAJAIiERCJgEgERCIgEgGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkAiIREImASAREIiASAZEIiERAJAIiERCJgEgERCIgEgGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkAiIREImASAREMiKgm4e39CJO4M+RXu8fT/A8yYSRRgTEdk0JaNQSOjTMhHf8L0OGmRLQskxp6N8pD/mzDRljWZaL66vLafvz/fn2LCN9aAvevTydZcg56exMDIgNGfQRxhYJiERAJAIiERCJgEgERCIgEgGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkAiIREImASAREIiASAZEIiERAJAIiERCJgEgERCIgEgGRCIhEQCQCIhEQiYBIBEQiIBIBkQiIREAkPwDpYUq7GW6pZAAAAABJRU5ErkJggg=="),
    "icon-512.png": base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAIAAAB7GkOtAAAIx0lEQVR4Xu3czU3dQBSA0RBlj5AogxJSQDYUQReUkC5SBBsKoIQUFEXsgvLDs2fGzndOATz7Wrrfe0aaq9ub6w8A9Hzs3TIAPwkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABEfYre9yF9//b5kNd1aHcPL2uv78vT17UXcEbP949nvOz/z9XtzfX/d1fnYu/vYnIJ7P1dKMFaArCS1b+7CRmw+ncnA6v4H8Aytv8Io6dq+49gqqsIwBqj91TZuNnaU+OY7RICsMC4DcWrERO2oUYz4fkEYLYRu4m39p2z3TSHOU8mAFPtu5X4s72mbSvNZNozCcA8e+0j/t32mdtH85n5NAIwyfZNxGW2TN4mWsXk5xAAgCgBmGHLl1C2u2z+voSuZf4TCABAlAAARAnAcJe9f2Bf730K3j8cgacwmgAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAEQJAECUAABECQBAlAAARAkAQJQAAER9it73Sdw9vJzkSid577H+SzzfPy753MNyrP9h+QUAECUAAFECABAlAABRAgAQJQAAUQIAECUAAFECABAlAABRAgAQJQAAUQ6DO7RTnH3GL5x9xln4BQAQJQAAUQIAECUAAFECABAlAABRAgAQJQAAUQIAECUAAFECABAlAABRDoM7tLuHl0Nf32/Ez7B7vn8841Nzhl2QXwAAUQIAECUAAFECABAlAABRAgAQJQAAUQIAECUAAFECABDlKIhDi5+pcFLOVOAs/AIAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEgCAKAEAiBIAgCgBAIgSAIAoAQCIEoDh7h5ehn8Gf/Pep/B8//i3P8lwnsJoAgAQJQAAUQIww3vfP7Cvy+bv/cNa5j+BAABECcAkl30JZbstk/cldBWTn0MA5tmyibjM9pnbRPOZ+TQCMNX2fcS/22va9tFMpj2TAMy211biz/ads600hzlPJgAL7LubeGvEhO2m0Ux4PgFYY8SG4tW42dpQ45jtEgKwzLg9VTZ6qvbUCKa6ytXtzfWqz+bV92+fjWK70av/F1+evm6/Zqz+tQTgQJTgApP3/ltKcAF7/yAEACDK/wAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACBKAACiBAAgSgAAogQAIEoAAKIEACDqB80QoaFBypUaAAAAAElFTkSuQmCC"),
}


async def static(req):
    data = ICONS.get(req.path_params["name"])
    if data is None:
        return Response(status_code=404)
    return Response(data, media_type="image/png", headers={"Cache-Control": "public, max-age=604800"})


# ---------- Привычки: общие отметки для PWA на GitHub Pages и виджета на iPhone ----------
# Без пароля: виджет не может хранить ключ. Здесь только список привычек и дни отметок,
# каждое изменение проверяется, а kv_set раз в час кладёт снимок в history.
PV_ORIGIN = os.environ.get("PV_ORIGIN", "https://ivansereda91-dotcom.github.io")
PV_LOCK = threading.Lock()
PV_ID = re.compile(r"^[\w-]{1,40}$")
PV_DAY = re.compile(r"^\d{4}-\d{2}-\d{2}$")
PV_COLOR = re.compile(r"^#[0-9a-fA-F]{6}$")


def pv_cors(resp):
    resp.headers["Access-Control-Allow-Origin"] = PV_ORIGIN
    resp.headers["Access-Control-Allow-Methods"] = "GET, PUT, POST, OPTIONS"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
    resp.headers["Access-Control-Max-Age"] = "86400"
    resp.headers["Cache-Control"] = "no-store"
    return resp


def pv_clean_habit(h):
    if not isinstance(h, dict) or not PV_ID.match(str(h.get("id", ""))):
        return None
    name = str(h.get("name", "")).strip()[:80]
    if not name:
        return None
    color = str(h.get("color", ""))
    done = h.get("done") if isinstance(h.get("done"), list) else []
    return {"id": h["id"], "name": name, "desc": str(h.get("desc", "") or "").strip()[:120],
            "emoji": str(h.get("emoji", "") or "")[:16], "color": color if PV_COLOR.match(color) else "#3d6fb6",
            "done": sorted({d for d in done if isinstance(d, str) and PV_DAY.match(d)})}


def pv_get():
    return kv_get("privychki") or {"v": 0, "habits": []}


async def api_privychki(req):
    if req.method == "OPTIONS":
        return pv_cors(Response(status_code=204))
    if req.method == "GET":
        return pv_cors(JSONResponse(pv_get()))
    # PUT: список привычек из приложения (порядок, названия, иконки, цвета).
    # Отметки уже известных привычек остаются серверными: их меняет только /mark.
    try:
        d = await req.json()
        raw = d.get("habits")
        assert isinstance(raw, list) and len(raw) <= 100
    except Exception:
        return pv_cors(JSONResponse({"error": "bad data"}, 400))
    habits = [h for h in (pv_clean_habit(x) for x in raw) if h]
    if len({h["id"] for h in habits}) != len(habits):
        return pv_cors(JSONResponse({"error": "duplicate id"}, 400))
    with PV_LOCK:
        cur = pv_get()
        old = {h["id"]: h for h in cur.get("habits", [])}
        for h in habits:
            if h["id"] in old and d.get("full") is not True:  # full — восстановление из копии
                h["done"] = old[h["id"]]["done"]
        new = {"v": int(cur.get("v", 0)) + 1, "habits": habits}
        kv_set("privychki", new)
    return pv_cors(JSONResponse(new))


async def api_privychki_mark(req):
    if req.method == "OPTIONS":
        return pv_cors(Response(status_code=204))
    try:
        d = await req.json()
        hid, day, on = str(d.get("id", "")), str(d.get("day", "")), d.get("on")
        assert PV_ID.match(hid) and PV_DAY.match(day) and isinstance(on, bool)
    except Exception:
        return pv_cors(JSONResponse({"error": "bad data"}, 400))
    with PV_LOCK:
        cur = pv_get()
        h = next((x for x in cur.get("habits", []) if x["id"] == hid), None)
        if h is None:
            return pv_cors(JSONResponse({"error": "no habit"}, 404))
        days = set(h["done"])
        days.add(day) if on else days.discard(day)
        h["done"] = sorted(days)
        cur["v"] = int(cur.get("v", 0)) + 1
        kv_set("privychki", cur)
    return pv_cors(JSONResponse(cur))


init_db()
try:
    migrate_dates()
except Exception as e:  # не мешаем запуску, если в истории что-то странное
    print("migrate_dates:", e)
app = Starlette(routes=[
    Route("/", home), Route("/login", login, methods=["GET", "POST"]), Route("/logout", logout),
    Route("/kino", kino_page), Route("/books", books_page),
    Route("/api/kino", api_kino, methods=["GET", "PUT"]), Route("/api/kino/ver", api_kino_ver),
    Route("/api/kino/meta", api_meta, methods=["GET", "PUT"]), Route("/api/kino/meta/fill", api_meta_fill, methods=["POST"]),
    Route("/api/kino/meta/status", api_meta_status), Route("/itogi", itogi, methods=["GET", "POST"]),
    Route("/api/books", api_books), Route("/api/books/{id}", api_book, methods=["PUT", "DELETE"]),
    Route("/api/privychki", api_privychki, methods=["GET", "PUT", "OPTIONS"]),
    Route("/api/privychki/mark", api_privychki_mark, methods=["POST", "OPTIONS"]),
    Route("/export", export),Route("/import", import_page, methods=["GET", "POST"]),
    Route("/manifest.webmanifest", manifest), Route("/sw.js", sw), Route("/favicon.ico", lambda r: Response(ICONS["icon-192.png"], media_type="image/png")), Route("/static/{name}", static),
])
