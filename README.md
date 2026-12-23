# Места и музеи

Список мест и музеев к посещению (PWA) с паролем и работой без сети. Адрес: https://mesta.ivansereda.fr

Установка: `git clone -b mesta --single-branch https://github.com/ivansereda91-dotcom/dnevnik /opt/mesta && bash /opt/mesta/setup.sh`

- Обновить: `git -C /opt/mesta pull && bash /opt/mesta/setup.sh`
- Сменить пароль (все устройства войдут заново): `bash /opt/mesta/setup.sh password`
- Данные: `/var/lib/mesta/mesta.db`, 14 последних копий рядом, в `backup/`.
- Список: `static/data.json`, фото: `static/img/` (в основном Wikimedia Commons, ссылка на автора в поле `photo`). Новое фото кладите под новым именем: старые хранятся в кэше телефона.
- Живёт в отдельной ветке `mesta` репозитория «Дневников», с ними не связано.
