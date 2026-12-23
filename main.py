"""«Места и музеи»: список мест к посещению. В базе только отметки и свои пункты, сам список лежит в static/data.json."""
import asyncio
import hashlib
import hmac
import json
import os
import re
import sqlite3
import time
from datetime import date
from pathlib import Path

from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, Response
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

HERE = Path(__file__).parent
DB_PATH = os.getenv("DB_PATH", "mesta.db")
SECRET = os.environ["SECRET"].encode()
PASSWORD_HASH = os.environ["PASSWORD_HASH"]
SECURE = os.getenv("INSECURE") != "1"
AGE = 390 * 86400
ID = re.compile(r"[A-Za-z0-9_-]{1,40}")
DOC = re.compile(r"(visits|items)/[A-Za-z0-9_-]{1,40}")
MAX_BODY, MAX_DOC, MAX_DOCS = 1_000_000, 10_000, 5000

db = sqlite3.connect(DB_PATH, check_same_thread=False)
db.executescript("""PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS docs(id TEXT PRIMARY KEY, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS seen(op TEXT PRIMARY KEY, at INTEGER NOT NULL);
INSERT OR IGNORE INTO meta VALUES('v',1);""")

# Отметки из артефакта: SEED="дата:id,id дата:id", переносятся один раз
if os.getenv("SEED") and not db.execute("SELECT 1 FROM meta WHERE k='seeded'").fetchone():
    with db:
        for part in os.environ["SEED"].split():
            day, _, ids = part.partition(":")
            date.fromisoformat(day)
            for i in ids.split(","):
                if ID.fullmatch(i):
                    db.execute("INSERT OR IGNORE INTO docs VALUES(?,?)", ("visits/" + i, json.dumps({"date": day})))
        db.execute("INSERT INTO meta VALUES('seeded',1)")
        db.execute("UPDATE meta SET v=v+1 WHERE k='v'")


def sign(exp: int) -> str:
    return f"{exp}.{hmac.new(SECRET, str(exp).encode(), 'sha256').hexdigest()}"


def authed(r: Request) -> bool:
    c = r.cookies.get("s", "")
    exp = c.split(".")[0]
    return exp.isascii() and exp.isdigit() and len(exp) < 13 and int(exp) > time.time() and hmac.compare_digest(c.encode(), sign(int(exp)).encode())


def with_cookie(resp: Response) -> Response:
    resp.set_cookie("s", sign(int(time.time()) + AGE), max_age=AGE, httponly=True, secure=SECURE, samesite="lax")
    return resp


def version() -> int:
    return db.execute("SELECT v FROM meta WHERE k='v'").fetchone()[0]


def state() -> dict:
    return {"v": version(), "docs": {i: json.loads(b) for i, b in db.execute("SELECT id,body FROM docs")}}


def backup() -> None:
    """Копия базы раз в день, хранится 14 последних."""
    d = Path(DB_PATH).resolve().parent / "backup"
    d.mkdir(exist_ok=True)
    f = d / f"{date.today()}.db"
    if not f.exists():
        out = sqlite3.connect(f)
        db.backup(out)
        out.close()
        for old in sorted(d.glob("*.db"))[:-14]:
            old.unlink()


fails: list[float] = []


async def login(r: Request):
    if "json" not in r.headers.get("content-type", ""):
        return JSONResponse({"error": "type"}, 415)
    now = time.time()
    fails[:] = [t for t in fails if now - t < 600]
    if len(fails) >= 20:
        return JSONResponse({"error": "wait"}, 429)
    try:
        pw = str((await r.json())["password"])[:200]
    except (ValueError, KeyError, TypeError):
        return JSONResponse({"error": "bad"}, 400)
    salt, want = PASSWORD_HASH.split("$")
    fails.append(now)  # до проверки: параллельные попытки тоже считаются
    got = await asyncio.to_thread(hashlib.scrypt, pw.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1)
    if not hmac.compare_digest(got.hex(), want):
        return JSONResponse({"error": "password"}, 403)
    fails.remove(now)
    return with_cookie(JSONResponse({"ok": True}))


async def docs(r: Request):
    if not authed(r):
        return JSONResponse({"error": "login"}, 401)
    v = version()
    return with_cookie(JSONResponse({"v": v} if r.query_params.get("v") == str(v) else state()))


async def ops(r: Request):
    if not authed(r):
        return JSONResponse({"error": "login"}, 401)
    if "json" not in r.headers.get("content-type", ""):
        return JSONResponse({"error": "type"}, 415)
    raw = await r.body()
    if len(raw) > MAX_BODY:
        return JSONResponse({"error": "size"}, 413)
    try:
        todo = json.loads(raw)
        assert isinstance(todo, list) and len(todo) <= 500
        for o in todo:
            assert ID.fullmatch(o["key"]) and DOC.fullmatch(o["id"]) and o["op"] in ("set", "delete")
            assert o["op"] == "delete" or isinstance(o["data"], dict)
    except (ValueError, AssertionError, KeyError, TypeError):
        return JSONResponse({"error": "bad"}, 400)
    backup()
    with db:
        changed = False
        for o in todo:
            if not db.execute("INSERT OR IGNORE INTO seen VALUES(?,?)", (o["key"], int(time.time()))).rowcount:
                continue  # повтор после обрыва связи
            i = o["id"]
            if o["op"] == "delete":
                db.execute("DELETE FROM docs WHERE id=?", (i,))
            else:
                body = json.dumps(o["data"], ensure_ascii=False)
                new = not db.execute("SELECT 1 FROM docs WHERE id=?", (i,)).fetchone()
                full = new and db.execute("SELECT count(*) FROM docs").fetchone()[0] >= MAX_DOCS
                if full or len(body) > MAX_DOC:
                    continue
                db.execute("INSERT OR REPLACE INTO docs VALUES(?,?)", (i, body))
            changed = True
        if changed:
            db.execute("UPDATE meta SET v=v+1 WHERE k='v'")
        db.execute("DELETE FROM seen WHERE at<?", (int(time.time()) - 90 * 86400,))
    return JSONResponse(state())


CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"


def page(name: str, media: str):
    async def view(_):
        return FileResponse(HERE / "static" / name, media_type=media,
                            headers={"Cache-Control": "no-cache", "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff"})
    return view


app = Starlette(routes=[
    Route("/", page("index.html", "text/html")),
    Route("/sw.js", page("sw.js", "text/javascript")),
    Route("/api/login", login, methods=["POST"]),
    Route("/api/docs", docs),
    Route("/api/ops", ops, methods=["POST"]),
    Mount("/static", StaticFiles(directory=HERE / "static")),
])
