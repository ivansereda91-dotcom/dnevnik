"""«Район на район»: партии по сети. Хранит партии и передаёт ход, саму игру считают телефоны игроков.
Только стандартный Python, ничего ставить не нужно."""
import gzip, hashlib, hmac, json, os, re, secrets, sqlite3, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs

DB = os.environ.get('DB_PATH', 'raion.db')
PORT = int(os.environ.get('PORT', '8097'))
WAIT = int(os.environ.get('TURN_WAIT', 24 * 3600))    # через столько секунд за пропавшего ходит бот
QUIET = min(600, WAIT)                                # но не раньше, чем он сам замолчал
LEASE = 900
MAX_BODY, MAX_GAMES, KEEP = 3_000_000, 1000, 90 * 86400
SEATS, ABC = 8, '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
L = threading.RLock()
con = sqlite3.connect(DB, check_same_thread=False, isolation_level=None)
con.execute('PRAGMA journal_mode=WAL')
con.execute('CREATE TABLE IF NOT EXISTS games(code TEXT PRIMARY KEY, meta TEXT NOT NULL, state BLOB, ver INTEGER NOT NULL, ts REAL NOT NULL)')
seen, made = {}, {}


class Err(Exception):
    def __init__(s, code, text): s.code, s.text = code, text


H = lambda t: hashlib.sha256(t.encode()).hexdigest()


def name(v):
    v = re.sub(r'[^\w .\-]', '', str(v or ''), flags=re.U).strip()[:16]
    if not v: raise Err(400, 'Впишите имя')
    return v


def num(v, lo, hi):
    try: v = int(v)
    except (TypeError, ValueError): raise Err(400, 'Неверный запрос')
    if not lo <= v <= hi: raise Err(400, 'Неверный запрос')
    return v


def get(code):
    r = con.execute('SELECT meta,ver FROM games WHERE code=?', (code,)).fetchone()
    if not r: raise Err(404, 'Такой партии нет')
    return json.loads(r[0]), r[1]


def put(code, m): con.execute('UPDATE games SET meta=?,ts=? WHERE code=?', (json.dumps(m, ensure_ascii=False), time.time(), code))


def who(m, tok):
    if not tok: return None
    h = H(tok)
    for i, s in m['seats'].items():
        if hmac.compare_digest(s['tok'], h): return int(i)
    return None


def need(m, tok):
    i = who(m, tok)
    if i is None: raise Err(403, 'Вы не в этой партии')
    return i


def expired(m, now):
    return m['phase'] == 'play' and now - m['since'] > WAIT and now - m['saved'] > QUIET and now > m.get('lease', {}).get('till', 0)


def info(code, m, ver, me):
    now = time.time()
    if me is not None: seen[(code, me)] = now
    return {'code': code, 'phase': m['phase'], 'cfg': m['cfg'], 'host': m['host'], 'me': me, 'cur': m.get('cur'), 'day': m.get('day'), 'ver': ver,
            'wait': int(now - m.get('since', now)), 'expired': expired(m, now),
            'seats': {i: {'name': s['name'], 'on': now - seen.get((code, int(i)), 0) < 15, 'quit': bool(s.get('quit'))} for i, s in m['seats'].items()}}


def new(b, ip):
    now = time.time()
    made[ip] = [t for t in made.get(ip, []) if now - t < 86400]
    if len(made[ip]) >= 30: raise Err(429, 'Слишком много новых партий за день')
    con.execute('DELETE FROM games WHERE ts<?', (now - KEEP,))
    if con.execute('SELECT COUNT(*) FROM games').fetchone()[0] >= MAX_GAMES: raise Err(503, 'На сервере слишком много партий')
    cfg = {'city': b.get('city', 'msk'), 'sz': b.get('sz'), 'sea': b.get('sea'), 'mis': b.get('mis')}
    if cfg['city'] not in ('msk', 'spb') or cfg['sz'] not in ('L', 'XL', 'XXL') or cfg['sea'] not in ('win', 'spr', 'sum', 'aut') or not re.fullmatch('[a-z]{2,12}', str(cfg['mis'])): raise Err(400, 'Неверный запрос')
    i, n, tok = num(b.get('i'), 0, SEATS - 1), name(b.get('name')), secrets.token_urlsafe(18)
    while True:
        code = ''.join(secrets.choice(ABC) for _ in range(7))
        if not con.execute('SELECT 1 FROM games WHERE code=?', (code,)).fetchone(): break
    m = {'cfg': cfg, 'host': i, 'phase': 'lobby', 'seats': {str(i): {'name': n, 'tok': H(tok)}}}
    con.execute('INSERT INTO games VALUES(?,?,NULL,0,?)', (code, json.dumps(m, ensure_ascii=False), now))
    made[ip].append(now)
    return {**info(code, m, 0, i), 'tok': tok}


def api(method, code, act, q, b, raw, gz, tok, ip):
    now = time.time()
    if code == 'new' and method == 'POST': return new(b, ip)
    m, ver = get(code)
    if method == 'GET' and not act: return info(code, m, ver, who(m, tok))
    if method == 'POST' and act == 'join':
        if who(m, tok) is not None: raise Err(409, 'Вы уже в этой партии')
        if m['phase'] != 'lobby': raise Err(409, 'Партия уже началась')
        i = str(num(b.get('i'), 0, SEATS - 1))
        if i in m['seats']: raise Err(409, 'Этот район уже занят')
        t = secrets.token_urlsafe(18)
        m['seats'][i] = {'name': name(b.get('name')), 'tok': H(t)}
        put(code, m)
        return {**info(code, m, ver, int(i)), 'tok': t}
    me = need(m, tok)
    if method == 'POST' and act == 'leave':
        if m['phase'] != 'lobby': raise Err(409, 'Партия уже началась')
        if me == m['host']: con.execute('DELETE FROM games WHERE code=?', (code,))
        else: del m['seats'][str(me)]; put(code, m)
        return {'ok': 1}
    if method == 'POST' and act == 'take':
        if m['cur'] == me or not expired(m, now): raise Err(409, 'Ход ещё не просрочен')
        m['lease'] = {'i': me, 'till': now + LEASE}
        put(code, m)
        return info(code, m, ver, me)
    if method == 'GET' and act == 'state':
        r = con.execute('SELECT state FROM games WHERE code=?', (code,)).fetchone()[0]
        if r is None: raise Err(409, 'Партия ещё не началась')
        return r, ver
    if method == 'PUT' and act == 'state':
        if m['phase'] == 'over': raise Err(409, 'Партия окончена')
        if num(q.get('ver'), 0, 10**9) != ver: raise Err(409, 'Партия уже ушла вперёд')
        ls = m.get('lease') or {}
        lease = ls.get('i') == me and now < ls.get('till', 0)
        if m['phase'] == 'lobby':
            if me != m['host']: raise Err(403, 'Начать может только тот, кто создал партию')
            if len(m['seats']) < 2: raise Err(409, 'Нужен хотя бы ещё один игрок')
        elif lease: pass
        elif m['cur'] != me or now < ls.get('till', 0): raise Err(409, 'Сейчас не ваш ход')
        if len(raw) < 1000: raise Err(400, 'Пустая партия')
        if not gz: raw = gzip.compress(raw, 5)
        elif raw[:2] != b'\x1f\x8b': raise Err(400, 'Неверный запрос')
        cur = num(q.get('cur'), 0, SEATS - 1)
        if str(cur) not in m['seats']: raise Err(400, 'Неверный запрос')
        if q.get('quit'): m['seats'][str(me)]['quit'] = 1
        if m['phase'] == 'lobby' or cur != m['cur'] or q.get('pass'): m['since'] = now
        m.update(cur=cur, day=num(q.get('day'), 1, 100000), saved=now, phase='over' if q.get('over') else 'play')
        if q.get('pass'): m.pop('lease', None)
        ver += 1
        con.execute('UPDATE games SET meta=?,state=?,ver=?,ts=? WHERE code=?', (json.dumps(m, ensure_ascii=False), raw, ver, now, code))
        return info(code, m, ver, me)
    raise Err(404, 'Нет такого адреса')


class Handler(BaseHTTPRequestHandler):
    protocol_version, server_version, sys_version, timeout = 'HTTP/1.1', 'raion', '', 60

    def out(s, code, body, extra=()):
        s.send_response(code)
        for k, v in (('Content-Type', 'application/json; charset=utf-8'), ('Cache-Control', 'no-store'), ('Content-Length', str(len(body))), *extra): s.send_header(k, v)
        s.end_headers()
        s.wfile.write(body)

    def run(s):
        try:
            n = int(s.headers.get('Content-Length') or 0)
            if n > MAX_BODY or n < 0: s.close_connection = True; raise Err(413, 'Слишком большая партия')
            raw = s.rfile.read(n) if n else b''
            u = urlsplit(s.path)
            z = re.fullmatch(r'/api/(?:(new)|g/([0-9A-Z]{7})(?:/([a-z]+))?)', u.path)
            if u.path == '/api/health': return s.out(200, b'{"ok":1}')
            if not z: raise Err(404, 'Нет такого адреса')
            b = {}
            if s.command == 'POST' and raw:
                try: b = json.loads(raw)
                except ValueError: raise Err(400, 'Неверный запрос')
                if not isinstance(b, dict): raise Err(400, 'Неверный запрос')
            q = {k: v[0] for k, v in parse_qs(u.query).items()}
            tok = (s.headers.get('Authorization') or '').removeprefix('Bearer ').strip()
            ip = (s.headers.get('X-Forwarded-For') or s.client_address[0]).split(',')[-1].strip()
            with L: r = api(s.command, z[1] or z[2], z[3], q, b, raw, s.headers.get('X-Gz') == '1', tok, ip)
            if isinstance(r, tuple): return s.out(200, r[0], (('Content-Encoding', 'gzip'), ('X-Ver', str(r[1]))))
            s.out(200, json.dumps(r, ensure_ascii=False).encode())
        except Err as e: s.out(e.code, json.dumps({'error': e.text}, ensure_ascii=False).encode())
        except (BrokenPipeError, ConnectionResetError, TimeoutError): s.close_connection = True

    do_GET = do_POST = do_PUT = run
    def log_message(s, *a): pass


if __name__ == '__main__':
    ThreadingHTTPServer.daemon_threads = True
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
