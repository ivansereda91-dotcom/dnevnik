# Район на район

Пошаговая игра про районы Москвы и Петербурга 90-х: одиночная, с одного телефона и по сети. Адрес: https://raion.ivansereda.fr

Установка: `git clone -b raion --single-branch https://github.com/ivansereda91-dotcom/dnevnik /opt/raion && bash /opt/raion/setup.sh`

- Обновить: `git -C /opt/raion pull && bash /opt/raion/setup.sh`. Партии сохраняются.
- `main.py`: хранит партии и передаёт ход (только стандартный Python). Саму игру считают телефоны игроков.
- Данные: `/var/lib/raion/raion.db`. Партии, в которые не играли 90 дней, удаляются.
- За игрока, пропавшего на сутки, ходит бот, как только партию откроет кто-то из друзей. Срок задаёт `TURN_WAIT` (в секундах) в `/opt/raion/.env`.
- `site/`: сама игра. Исходники правятся в чате Claude, сетевая часть в `site/js/net.js` и `site/net.css`.
- Живёт в отдельной ветке `raion` репозитория «Дневников», с ними не связано.
