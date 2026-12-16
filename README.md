# ATELIER / Fashion Store Admin

Полностью отдельная админ-панель магазина одежды. Клиентского магазина нет.

## Быстрый запуск на macOS / Windows / Linux

Требуется Node.js 20+ (рекомендуется Node.js 22+) и npm.

```bash
npm install
npm run dev
```

Откройте http://localhost:3000. Backend: http://localhost:4000/api/health.

Демонстрационный вход: `admin@atelier.local` / `admin123` (заполнен автоматически).

Если запускаете серверы отдельно, откройте два терминала в корне проекта:

```bash
npm run dev:backend
npm run dev:frontend
```

Данные сохраняются в `backend/data/store.json` (файл создаётся автоматически при первом запуске). Для полного сброса демонстрационных данных остановите сервер и удалите этот файл.

## Что реализовано

- Обзор: реальные данные каталога, остатки, стоимость по розничной цене, график категорий, журнал изменений.
- Товары: CRUD, поиск, фильтры, таблица и карточки, загрузка фотографии или URL, цена, описание, артикул.
- Категории, размеры, цвета с HEX, стили: отдельные CRUD-страницы; защита от удаления используемых элементов.
- Склад: отдельный остаток для каждого сочетания размера и цвета, PATCH-запрос, фильтры.
- Вход администратора, закрытые API-маршруты, выход, светлая/тёмная темы, адаптивная вёрстка, анимации Framer Motion.
- 8 демонстрационных товаров с локальными векторными иллюстрациями. Фото можно заменить в интерфейсе.

## Структура

```
atelier-admin/
  package.json                 # общие npm scripts (workspaces)
  backend/
    src/
      server.js                # Express, маршруты, глобальные middleware
      seed.js                  # стартовые данные
      store.js                 # локальное JSON-хранилище
      middleware/
        logger.js              # лог запроса
        auth.js                # проверка токена администратора
        validation.js          # валидация POST/PUT
        errors.js              # обработка ошибок, 404
      routes/
        products.js            # CRUD товаров
        catalog.js             # CRUD справочников
        inventory.js           # склад
        dashboard.js           # агрегированные данные
  frontend/
    app/                       # Next.js App Router, отдельная страница на раздел
    components/                # Sidebar, формы, диалоги, общие элементы
    lib/api.ts                 # Axios + async/await, токен, API-запросы
    lib/types.ts               # типы TypeScript
    public/products/           # локальные SVG-иллюстрации
```

## REST API

| Метод | Маршрут | Назначение |
|---|---|---|
| GET | /api/health | Проверка запуска API (без авторизации) |
| POST | /api/auth/login | Вход (email, password) |
| GET | /api/auth/me | Проверка сессии |
| POST | /api/auth/logout | Выход |
| GET | /api/dashboard | Статистика и действия |
| GET | /api/products | Все товары (q, category, status — необязательные фильтры) |
| GET | /api/products/:id | Один товар |
| POST | /api/products | Создать товар |
| PUT | /api/products/:id | Обновить товар |
| DELETE | /api/products/:id | Удалить товар |
| GET | /api/catalog | Все справочники |
| GET | /api/catalog/:type | Один справочник |
| POST | /api/catalog/:type | Создать элемент |
| PUT | /api/catalog/:type/:id | Обновить элемент |
| DELETE | /api/catalog/:type/:id | Удалить элемент |
| GET | /api/inventory | Все товары с вариантами |
| PATCH | /api/inventory/:productId/:variantId | Изменить stock варианта |

`:type` = `categories`, `sizes`, `colors`, `styles`.
Для защищённых маршрутов нужен заголовок `Authorization: Bearer <token>`.

## Как работает middleware

1. `logger` регистрирует запрос и время выполнения.
2. `cors` разрешает запросы с нужного frontend origin.
3. `express.json()` преобразует JSON тела в `req.body`.
4. `auth` проверяет токен и передаёт управление дальше через `next()`.
5. `validateProduct` / `validateCatalog` проверяют данные перед CRUD.
6. Маршрут выполняет действие и возвращает ответ.
7. `notFound` и `errorHandler` обрабатывают ошибки.

Frontend отправляет запросы через Axios; Next.js перенаправляет `/api/*` на Express через rewrite. Если нужен иной порт, задайте `PORT` в `backend/.env` и `API_URL` в `frontend/.env.local`.

## Ограничения демонстрационной версии

Проект рассчитан на локальную разработку/учебный показ. Не выставляйте демо-пароль в интернет. Для изменения логина скопируйте `backend/.env.example` в `backend/.env` и задайте свои значения. Сессии в памяти процесса действуют 12 часов и сбрасываются при перезапуске backend. JSON-хранилище не предназначено для нескольких серверных процессов. Перед публичным продакшеном нужны БД, безопасные HttpOnly cookie/сессии, хеширование паролей, HTTPS, rate limiting и полноценное файловое хранилище. Демо-график показывает реальные остатки, а не историю продаж: модуль продаж в задаче отсутствует.

## Проверка

```bash
npm test
npm run typecheck
npm run build
```
# internet-magazin-node-js
