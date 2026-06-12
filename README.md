# E-commerce Catalog Project

Полноценный каталог товаров: **Express + PostgreSQL + OpenSearch** (backend) и **Next.js + TypeScript** (frontend).

## Структура

```
E-commerce_project/
├── backup__shop-backend/   # API на порту 3000
└── front-end/                # UI на порту 3050
```

## Backend

### Требования

- Node.js 18+
- PostgreSQL
- OpenSearch (опционально — без него поиск работает через PostgreSQL)

### Запуск

```powershell
cd backup__shop-backend
npm install
copy .env.example .env   # настройте DATABASE_URL
npm run db:push
npm run db:seed
npm run search:reindex   # если OpenSearch запущен
npm start
```

API: http://localhost:3000

### Основные эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/products` | Список с фильтрами, сортировкой, пагинацией |
| GET | `/api/products/slug/:slug` | Товар по slug |
| GET | `/api/search/suggest?q=` | Автодополнение |
| GET | `/api/search/facets` | Фасеты для фильтров |
| GET | `/api/categories/tree` | Дерево категорий |
| GET/POST/DELETE | `/api/saved-searches` | Сохранённые поиски |

## Frontend

### Запуск

```powershell
cd front-end
npm install
copy .env.local.example .env.local
npm run dev
```

UI: http://localhost:3050

### Возможности

- Каталог с пагинацией и переключателем бесконечной прокрутки (24/48/96)
- Быстрый просмотр товара (модальное окно)
- Поиск с автодополнением
- Фильтры: цена, бренды (multi), рейтинг, категории/подкategории, атрибуты (color/size/material)
- Сортировка: релевантность, цена, рейтинг, популярность, новинки
- SEO: `generateMetadata` + JSON-LD на странице товара
- Сохранение комбинаций фильтров (guestId в localStorage)
- Отображение предложений от нескольких продавцов
- Синхронизация фильтров с URL

## OpenSearch на Windows

В `opensearch/config/opensearch.yml`:

```yaml
plugins.security.disabled: true
```

Если индекс заблокирован: `npm run search:unblock` в папке backend.
