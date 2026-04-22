# Signal Lab - Quick Start Guide

Быстрая проверка приложения за 5 минут.

## 1. Запуск

```bash
git clone <repo>
cd signal-lab
docker compose up -d
```

Подождите ~2 минуты пока все сервисы запустятся.

## 2. Проверка UI

Откройте http://localhost:3000

Вы должны увидеть:
- ✅ Форму "Run Scenario" слева
- ✅ Ссылки на Observability Tools
- ✅ Таблицу "Run History" справа

## 3. Запуск сценария

1. Выберите тип сценария (например, `SYSTEM_ERROR`)
2. Нажмите "Run Scenario"
3. Увидите сообщение "Scenario started successfully!"
4. Через 5 секунд таблица обновится и покажет результат

## 4. Проверка Observability

### Prometheus Metrics
```bash
curl http://localhost:3002/api/v1/core/metrics | grep scenario_
```

Или откройте: http://localhost:9090

### Grafana Dashboard
1. Откройте http://localhost:3001
2. Логин: `admin` / Пароль: `admin`
3. Перейдите в Dashboards → Signal Lab Overview
4. Увидите графики с метриками

### Loki Logs
В Grafana:
1. Explore → Loki
2. Query: `{app="signal-lab"}`
3. Увидите структурированные логи

## 5. API Endpoints

```bash
# Health check
curl http://localhost:3002/api/v1/core/health

# Run scenario
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/SYSTEM_ERROR/run \
  -H "Content-Type: application/json" \
  -d '{"name": "Test"}'

# Get scenarios
curl http://localhost:3002/api/v1/core/api/scenarios

# Swagger docs
open http://localhost:3002/api/v1/core/docs
```

## 6. Остановка

```bash
docker compose down

# Удалить данные
docker compose down -v
```

## Troubleshooting

### Порты заняты
Если порт 3000 занят:
```bash
# Изменить порт frontend в docker-compose.yml
ports:
  - "3005:3000"  # Вместо 3000:3000
```

### Backend не запускается
```bash
# Проверить логи
docker compose logs backend

# Проверить PostgreSQL
docker compose logs postgres
```

### Frontend не подключается к API
Проверьте, что backend запущен:
```bash
curl http://localhost:3002/api/v1/core/health
```

## Что дальше?

- Изучите [README.md](./README.md) для детальной документации
- Посмотрите [observability/README.md](./observability/README.md) для настройки мониторинга
- Проверьте `.cursor/` для AI-артефактов
