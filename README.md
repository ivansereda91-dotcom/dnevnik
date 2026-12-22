# В дорогу

Семейный список вещей в поездку (PWA): общий для всех, с офлайн-режимом. Адрес: https://vdorogu.ivansereda.fr

Установка на сервер:

```
git clone -b vdorogu --single-branch https://github.com/ivansereda91-dotcom/dnevnik /opt/vdorogu
bash /opt/vdorogu/setup.sh
```

- Обновить: `git -C /opt/vdorogu pull && bash /opt/vdorogu/setup.sh`
- Сменить семейный пароль (все телефоны войдут заново): `bash /opt/vdorogu/setup.sh password`
- Данные: `/var/lib/vdorogu/vdorogu.db`, копии за 14 дней рядом, в `backup/`.
- Живёт в отдельной ветке `vdorogu` репозитория «Дневников», с ними не связано.
