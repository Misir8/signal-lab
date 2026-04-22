# Signal Lab

**Signal Lab** — observability playground для демонстрации метрик, логов и ошибок в реальном времени.

Маленькое приложение, через которое можно запускать сценарии, генерирующие метрики, логи и ошибки. Интервьюер нажимает кнопку в UI, видит результат в Grafana, Loki и Sentry.

## 🚀 Быстрый старт (15 минут)

### Вариант 1: Docker Compose (рекомендуется)

Запустить всё приложение одной командой:

```bash
# Клонировать репозиторий
git clone <repo>
cd signal-lab

# Запустить всё (frontend + backend + observability)
docker compose up -d

# Проверить статус
docker compose ps

# Просмотр логов
docker compose logs -f
```

Приложение будет доступно:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3002
- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Loki**: http://localhost:3100

### Вариант 2: Локальная разработка

Для разработки с hot-reload:

```bash
# Установить зависимости
yarn install
cd apps/web && npm install && cd ../..

# Запустить инфраструктуру
docker-compose -f docker-compose.dev.yml up -d

# Запустить backend
yarn start:core:dev

# В другом терминале запустить frontend
cd apps/web && npm run dev
```

Backend: http://localhost:3002  
Frontend: http://localhost:3001 (порт 3000 занят Grafana)

### 4. Проверка работоспособности

#### Проверить API
```bash
# Health check
curl http://localhost:3002/api/v1/core/health

# Swagger документация
open http://localhost:3002/api/v1/core/docs
```

#### Запустить тестовые сценарии
```bash
# System Error (генерирует ошибку)
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/SYSTEM_ERROR/run \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Error"}'

# Slow Operation (задержка 2-5 сек)
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/SLOW_OPERATION/run \
  -H "Content-Type: application/json" \
  -d '{}'

# High Load (10 параллельных операций)
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/HIGH_LOAD/run \
  -H "Content-Type: application/json" \
  -d '{}'

# Database Query (тестовые запросы к БД)
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/DATABASE_QUERY/run \
  -H "Content-Type: application/json" \
  -d '{}'
```

#### Проверить метрики
```bash
# Prometheus метрики
curl http://localhost:3002/api/v1/core/metrics | grep scenario_

# Или в браузере
open http://localhost:3002/api/v1/core/metrics
```

#### Проверить Observability

1. **Prometheus** - http://localhost:9090
   - Targets: http://localhost:9090/targets (должен быть `signal-lab-api` UP)
   - Query: `scenario_executions_total`

2. **Grafana** - http://localhost:3000
   - Credentials: `admin` / `admin`
   - Dashboard: "Signal Lab Overview"
   - Datasources: Prometheus + Loki

3. **Loki** - http://localhost:3100
   - Логи доступны через Grafana

### 5. Остановка

```bash
# Docker Compose
docker compose down

# Остановить и удалить данные
docker compose down -v

# Локальная разработка
# Остановить приложения (Ctrl+C)
docker-compose -f docker-compose.dev.yml down
```

---

## 📊 Архитектура

```
┌─────────────────────────────────────────────────────┐
│                   NestJS API                         │
│              (localhost:3002)                        │
│                                                      │
│  scenario.controller → scenario.service              │
│       │          │           │          │            │
│   Prisma/PG   Prometheus  Sentry    Structured      │
│   (persist)   (metrics)   (errors)  Logs → Loki     │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌──────────────┐    ┌─────────────────────┐
│  PostgreSQL  │    │      Grafana        │
│   (Prisma)   │    │  dashboards:        │
└──────────────┘    │  metrics + logs     │
                    └─────────────────────┘
```

## 🛠 Стек технологий

| Слой | Технологии |
|------|-----------|
| Backend | NestJS, TypeScript |
| Database | PostgreSQL, Prisma |
| Observability | Prometheus, Grafana, Loki, Sentry |
| Infrastructure | Docker Compose |

## 📁 Структура проекта

```
signal-lab/
├── apps/
│   ├── core/                    # NestJS приложение
│   │   └── src/
│   │       ├── scenarios/       # Сценарии для тестирования
│   │       ├── core.module.ts
│   │       └── main.ts
│   └── bootstrap.ts             # Конфигурация приложения
├── libs/
│   ├── constants/               # Константы
│   ├── entities/                # Базовые сущности
│   ├── exceptions/              # Обработка ошибок
│   ├── health/                  # Health checks
│   ├── logger/                  # Winston + Loki
│   ├── observability/           # Prometheus метрики
│   └── prisma/                  # Prisma клиент
├── config/                      # Конфигурационные файлы
├── observability/               # Конфиги Prometheus, Grafana, Loki
│   ├── prometheus/
│   ├── grafana/
│   └── loki/
├── prisma/                      # Prisma schema и миграции
└── docker-compose.dev.yml       # Docker окружение
```

## 🎯 API Endpoints

### Scenarios

- `POST /api/v1/core/api/scenarios/:type/run` - Запустить сценарий
  - Types: `SYSTEM_ERROR`, `SLOW_OPERATION`, `HIGH_LOAD`, `DATABASE_QUERY`
- `GET /api/v1/core/api/scenarios` - Список всех сценариев
- `GET /api/v1/core/api/scenarios/:id` - Детали сценария

### Observability

- `GET /api/v1/core/metrics` - Prometheus метрики
- `GET /api/v1/core/health` - Health check

### Documentation

- `GET /api/v1/core/docs` - Swagger UI

## 📈 Метрики

### Scenario Metrics
- `scenario_executions_total` - Общее количество запусков сценариев
- `scenario_duration_seconds` - Длительность выполнения (histogram)
- `scenario_errors_total` - Количество ошибок

### HTTP Metrics
- `http_requests_total` - Общее количество HTTP запросов
- `http_request_duration_seconds` - Длительность HTTP запросов

### System Metrics
- `process_cpu_*` - CPU usage
- `process_resident_memory_bytes` - Memory usage
- `nodejs_eventloop_lag_*` - Event loop lag

## 🧪 Сценарии

### SYSTEM_ERROR
Генерирует ошибку для тестирования error tracking (Sentry).
- Статус: `FAILED`
- Длительность: ~10ms
- Метрики: `scenario_errors_total`

### SLOW_OPERATION
Имитирует медленную операцию с задержкой 2-5 секунд.
- Статус: `COMPLETED`
- Длительность: 2000-5000ms
- Метрики: `scenario_duration_seconds`

### HIGH_LOAD
Запускает 10 параллельных операций для тестирования нагрузки.
- Статус: `COMPLETED`
- Длительность: ~100ms
- Метрики: `scenario_executions_total`

### DATABASE_QUERY
Выполняет тестовые запросы к базе данных.
- Статус: `COMPLETED`
- Длительность: ~20ms
- Метрики: Prisma query logs

## � Docker

### Полный стек (Production)

```bash
# Собрать и запустить
docker compose up -d --build

# Проверить логи
docker compose logs -f backend
docker compose logs -f frontend

# Остановить
docker compose down
```

### Только инфраструктура (Development)

```bash
# Запустить PostgreSQL + Observability
docker-compose -f docker-compose.dev.yml up -d

# Остановить
docker-compose -f docker-compose.dev.yml down
```

### Архитектура Docker

```
┌─────────────────────────────────────────┐
│  Frontend (Next.js)                     │
│  Port: 3000                             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend (NestJS)                       │
│  Port: 3002                             │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┴──────────┐
    ▼                     ▼
┌──────────┐    ┌─────────────────────┐
│PostgreSQL│    │  Observability      │
│Port: 5432│    │  - Prometheus: 9090 │
└──────────┘    │  - Grafana: 3001    │
                │  - Loki: 3100       │
                └─────────────────────┘
```

---

## �🔧 Разработка

### Доступные команды

```bash
# Сборка
yarn build:all

# Запуск
yarn start:core          # Production
yarn start:core:dev      # Development (watch mode)
yarn start:core:debug    # Debug mode

# Тестирование
yarn test                # Unit tests
yarn test:cov            # Coverage
yarn test:e2e            # E2E tests
yarn test:docker         # Tests in Docker

# Линтинг и форматирование
yarn lint
yarn lint:fix
yarn format

# База данных
yarn migration:create    # Создать миграцию
yarn migration:run       # Применить миграции
yarn migration:revert    # Откатить миграцию
```

### Переменные окружения

Конфигурация через `config/` файлы:
- `default.json` - базовые настройки
- `local.json` - локальная разработка
- `dev.json` - development окружение
- `custom-environment-variables.json` - маппинг env переменных

Основные переменные:
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB` - PostgreSQL
- `LOKI_HOST` - Loki endpoint
- `SENTRY_DSN`, `SENTRY_ENABLED` - Sentry
- `NODE_ENV` - окружение

## 🤖 Cursor AI Layer

Этот проект включает полный AI-слой для Cursor IDE, который позволяет новым чатам сразу понимать стек, conventions и workflows без ручного онбординга.

### Что включено

- **Rules** (6 файлов) - Conventions, constraints, patterns
- **Skills** (5 файлов) - Reusable workflows для типовых задач
- **Commands** (6 файлов) - Quick actions для конкретных сценариев
- **Hooks** (4 файла) - Automated checks и reminders

### Быстрый старт с AI

```bash
# Проверить observability для feature
@check-obs scenario

# Добавить новый endpoint
@add-endpoint user POST /api/users "Create user"

# Создать новый NestJS module
@nestjs-module-skill

# Проверить health всего stack
@health-check

# Запустить PRD
@run-prd docs/PRD-005-feature.md
```

### Подробная документация

См. [.cursor/README.md](./.cursor/README.md) для полного описания:
- Список всех rules и что каждый фиксирует
- Список skills и когда использовать
- Список commands и примеры использования
- Список hooks и какие проблемы решают
- Рекомендуемые marketplace skills

## 📚 Документация

- [Cursor AI Layer](./.cursor/README.md) - Полное описание AI-слоя
- [Observability README](./observability/README.md) - Детали по Prometheus, Grafana, Loki
- [Swagger UI](http://localhost:3002/api/v1/core/docs) - API документация
- [Verification Guide](./VERIFICATION.md) - Пошаговая проверка всех features

## 🐛 Troubleshooting

### Приложение не запускается
```bash
# Проверить PostgreSQL
docker exec signal-lab-postgres pg_isready -U postgres

# Проверить логи
docker-compose -f docker-compose.dev.yml logs postgres

# Пересоздать БД
docker-compose -f docker-compose.dev.yml down -v
docker-compose -f docker-compose.dev.yml up -d
```

### Prometheus не видит метрики
```bash
# Проверить endpoint
curl http://localhost:3002/api/v1/core/metrics

# Проверить targets в Prometheus
open http://localhost:9090/targets
```

### Grafana не показывает данные
1. Проверить datasources: http://localhost:3000/datasources
2. Проверить, что Prometheus и Loki доступны
3. Проверить временной диапазон в dashboard

## 📝 Лицензия

UNLICENSED
