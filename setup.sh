#!/usr/bin/env bash
# Установка «В дорогу»: bash /opt/vdorogu/setup.sh
# Сменить семейный пароль: bash /opt/vdorogu/setup.sh password
set -euo pipefail
DOMAIN="${DOMAIN:-vdorogu.ivansereda.fr}"
APP=/opt/vdorogu
PORT=8095

if [ ! -x "$APP/venv/bin/uvicorn" ]; then
  apt-get update -qq
  apt-get install -y -qq python3-venv
  python3 -m venv "$APP/venv"
fi
"$APP/venv/bin/pip" install -q -r "$APP/requirements.txt"

if [ ! -f "$APP/.env" ] || [ "${1:-}" = password ]; then
  while true; do
    echo
    read -rsp "Придумайте семейный пароль (от 8 символов): " PW; echo
    read -rsp "Повторите пароль: " PW2; echo
    [ "$PW" = "$PW2" ] || { echo "Пароли не совпали, ещё раз"; continue; }
    [ "${#PW}" -ge 8 ] || { echo "Слишком короткий, ещё раз"; continue; }
    break
  done
  HASH=$(PW="$PW" python3 -c 'import hashlib,os;s=os.urandom(16);print(s.hex()+"$"+hashlib.scrypt(os.environ["PW"].encode(),salt=s,n=2**14,r=8,p=1).hex())')
  SECRET=$(python3 -c 'import secrets;print(secrets.token_hex(32))')
  (umask 077; printf 'PASSWORD_HASH=%s\nSECRET=%s\nDB_PATH=/var/lib/vdorogu/vdorogu.db\n' "$HASH" "$SECRET" > "$APP/.env")
fi

cat > /etc/systemd/system/vdorogu.service <<UNIT
[Unit]
Description=V dorogu (packing list)
After=network.target

[Service]
DynamicUser=yes
StateDirectory=vdorogu
WorkingDirectory=$APP
Environment=PYTHONDONTWRITEBYTECODE=1
EnvironmentFile=$APP/.env
ExecStart=$APP/venv/bin/uvicorn main:app --host 127.0.0.1 --port $PORT --no-access-log
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable -q vdorogu
systemctl restart vdorogu

CF=/etc/caddy/Caddyfile
if ! grep -q "^$DOMAIN" "$CF"; then
  cp "$CF" "$CF.bak-vdorogu"
  printf '\n%s {\n\tencode gzip\n\treverse_proxy 127.0.0.1:%s\n}\n' "$DOMAIN" "$PORT" >> "$CF"
  if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
    systemctl reload caddy
  else
    cp "$CF.bak-vdorogu" "$CF"
    echo "Настройка Caddy не прошла проверку, вернул как было. Пришлите это сообщение Claude."; exit 1
  fi
fi

# Пусть сторож следит и за этим приложением
WD=/opt/watchdog/.env
if [ -f "$WD" ] && grep -q '^SERVICES=' "$WD" && ! grep -q '^SERVICES=.*\bvdorogu\b' "$WD"; then
  sed -i 's/^SERVICES=\(.*\)$/SERVICES=\1 vdorogu/' "$WD"
  systemctl restart watchdog-bot 2>/dev/null || true
fi

for _ in 1 2 3 4 5 6 7 8 9 10; do
  curl -fsS -o /dev/null "http://127.0.0.1:$PORT/" 2>/dev/null && { echo; echo "Готово: https://$DOMAIN"; exit 0; }
  sleep 1
done
echo "Приложение не ответило:"; journalctl -u vdorogu -n 20 --no-pager; exit 1
