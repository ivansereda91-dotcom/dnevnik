#!/usr/bin/env bash
# Установка «Места и музеи»: bash /opt/mesta/setup.sh
# Первый запуск может перенести отметки: bash /opt/mesta/setup.sh 2026-11-02:m-louvre,m-uffizi
# Сменить пароль: bash /opt/mesta/setup.sh password
set -euo pipefail
DOMAIN="${DOMAIN:-mesta.ivansereda.fr}"
APP=/opt/mesta
if [ -f "$APP/.env" ]; then
  PORT=$(sed -n 's/^PORT=//p' "$APP/.env")
  SEED=$(sed -n 's/^SEED="\(.*\)"$/\1/p' "$APP/.env")
else
  PORT=8096
  while ss -ltnH "sport = :$PORT" | grep -q .; do PORT=$((PORT+1)); done
  SEED="$*"
fi
[[ "$SEED" =~ ^[A-Za-z0-9:,\ _-]*$ ]] || { echo "Список отметок записан неверно"; exit 1; }

if [ ! -x "$APP/venv/bin/uvicorn" ]; then
  apt-get update -qq
  apt-get install -y -qq python3-venv
  python3 -m venv "$APP/venv"
fi
"$APP/venv/bin/pip" install -q -r "$APP/requirements.txt"

if [ ! -f "$APP/.env" ] || [ "${1:-}" = password ]; then
  while true; do
    echo
    read -rsp "Придумайте пароль (от 8 символов): " PW; echo
    read -rsp "Повторите пароль: " PW2; echo
    [ "$PW" = "$PW2" ] || { echo "Пароли не совпали, ещё раз"; continue; }
    [ "${#PW}" -ge 8 ] || { echo "Слишком короткий, ещё раз"; continue; }
    break
  done
  HASH=$(PW="$PW" python3 -c 'import hashlib,os;s=os.urandom(16);print(s.hex()+"$"+hashlib.scrypt(os.environ["PW"].encode(),salt=s,n=2**14,r=8,p=1).hex())')
  SECRET=$(python3 -c 'import secrets;print(secrets.token_hex(32))')
  (umask 077; printf 'PASSWORD_HASH=%s\nSECRET=%s\nDB_PATH=/var/lib/mesta/mesta.db\nPORT=%s\nSEED="%s"\n' "$HASH" "$SECRET" "$PORT" "$SEED" > "$APP/.env")
fi

cat > /etc/systemd/system/mesta.service <<UNIT
[Unit]
Description=Mesta i muzei
After=network.target

[Service]
DynamicUser=yes
StateDirectory=mesta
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
systemctl enable -q mesta
systemctl restart mesta

CF=/etc/caddy/Caddyfile
if ! grep -q "^$DOMAIN" "$CF"; then
  cp "$CF" "$CF.bak-mesta"
  printf '\n%s {\n\tencode gzip\n\treverse_proxy 127.0.0.1:%s\n}\n' "$DOMAIN" "$PORT" >> "$CF"
  if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
    systemctl reload caddy
  else
    cp "$CF.bak-mesta" "$CF"
    echo "Настройка Caddy не прошла проверку, вернул как было. Пришлите это сообщение Claude."; exit 1
  fi
fi

# Пусть сторож следит и за этим приложением
WD=/opt/watchdog/.env
if [ -f "$WD" ] && grep -q '^SERVICES=' "$WD" && ! grep -q '^SERVICES=.*\bmesta\b' "$WD"; then
  sed -i 's/^SERVICES=\(.*\)$/SERVICES=\1 mesta/' "$WD"
  systemctl restart watchdog-bot 2>/dev/null || true
fi

for _ in 1 2 3 4 5 6 7 8 9 10; do
  curl -fsS -o /dev/null "http://127.0.0.1:$PORT/" 2>/dev/null && { echo; echo "Готово: https://$DOMAIN"; exit 0; }
  sleep 1
done
echo "Приложение не ответило:"; journalctl -u mesta -n 20 --no-pager; exit 1
