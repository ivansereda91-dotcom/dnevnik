#!/usr/bin/env bash
# Установка «Музейной прогулки»: bash /opt/igra/setup.sh
# Обычные файлы, отдельной программы на сервере нет: их раздаёт Caddy.
set -euo pipefail
DOMAIN="${DOMAIN:-igra.ivansereda.fr}"
SITE=/opt/igra/site
CF=/etc/caddy/Caddyfile
chmod -R a+rX /opt/igra
if ! grep -q "^$DOMAIN" "$CF"; then
  cp "$CF" "$CF.bak-igra"
  printf '\n%s {\n\tencode gzip\n\troot * %s\n\theader Cache-Control no-cache\n\tfile_server\n}\n' "$DOMAIN" "$SITE" >> "$CF"
  if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
    systemctl reload caddy
  else
    cp "$CF.bak-igra" "$CF"
    echo "Настройка Caddy не прошла проверку, вернул как было. Пришлите это сообщение Claude."; exit 1
  fi
fi
for _ in $(seq 30); do
  curl -fsS -o /dev/null "https://$DOMAIN/" 2>/dev/null && { echo; echo "Готово: https://$DOMAIN"; exit 0; }
  sleep 1
done
echo "Сайт пока не ответил:"; curl -sSI "https://$DOMAIN/" || true; journalctl -u caddy -n 15 --no-pager; exit 1
