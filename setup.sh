#!/usr/bin/env bash
# Установка и обновление игры «Район на район»: bash /opt/raion/setup.sh
set -euo pipefail
DOMAIN="${DOMAIN:-raion.ivansereda.fr}"
APP=/opt/raion
CF=/etc/caddy/Caddyfile

FREE=$(df -Pm "$APP" | awk 'NR==2{print $4}')
if [ "$FREE" -lt 500 ]; then echo "На диске свободно только $FREE МБ, нужно хотя бы 500. Ничего не менял."; exit 1; fi
python3 -c 'import sys; sys.exit(sys.version_info < (3, 9))' || { echo "Нужен Python 3.9 или новее. Пришлите это сообщение Claude."; exit 1; }

if [ -f "$APP/.env" ]; then
  PORT=$(sed -n 's/^PORT=//p' "$APP/.env")
else
  PORT=8110
  while ss -ltnH "sport = :$PORT" | grep -q .; do PORT=$((PORT+1)); done
  printf 'PORT=%s\nDB_PATH=/var/lib/raion/raion.db\n' "$PORT" > "$APP/.env"
fi
chmod -R a+rX "$APP"

cat > /etc/systemd/system/raion.service <<UNIT
[Unit]
Description=Raion na raion (game)
After=network.target

[Service]
DynamicUser=yes
StateDirectory=raion
WorkingDirectory=$APP
Environment=PYTHONDONTWRITEBYTECODE=1
EnvironmentFile=$APP/.env
ExecStart=/usr/bin/python3 $APP/main.py
Restart=always
RestartSec=3
MemoryMax=400M
ProtectHome=yes
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable -q raion
systemctl restart raion

if ! grep -q "^$DOMAIN" "$CF"; then
  cp "$CF" "$CF.bak-raion"
  sed -e "s|@DOMAIN@|$DOMAIN|" -e "s|@PORT@|$PORT|" -e "s|@SITE@|$APP/site|" "$APP/Caddyfile.part" >> "$CF"
  if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
    systemctl reload caddy
  else
    cp "$CF.bak-raion" "$CF"
    echo "Настройка Caddy не прошла проверку, вернул как было. Пришлите это сообщение Claude."; exit 1
  fi
fi

# Пусть сторож следит и за игрой
WD=/opt/watchdog/.env
if [ -f "$WD" ] && grep -q '^SERVICES=' "$WD" && ! grep -q '^SERVICES=.*\braion\b' "$WD"; then
  sed -i 's/^SERVICES=\(.*\)$/SERVICES=\1 raion/' "$WD"
  systemctl restart watchdog-bot 2>/dev/null || true
fi

for _ in $(seq 10); do curl -fsS -o /dev/null "http://127.0.0.1:$PORT/api/health" 2>/dev/null && break; sleep 1; done
curl -fsS -o /dev/null "http://127.0.0.1:$PORT/api/health" || { echo "Игра не запустилась:"; journalctl -u raion -n 20 --no-pager; exit 1; }
for _ in $(seq 40); do
  curl -fsS -o /dev/null "https://$DOMAIN/api/health" 2>/dev/null && { echo; echo "Готово: https://$DOMAIN"; exit 0; }
  sleep 1
done
echo "Игра запущена, но адрес https://$DOMAIN пока не отвечает:"; curl -sSI "https://$DOMAIN/" || true; journalctl -u caddy -n 15 --no-pager; exit 1
