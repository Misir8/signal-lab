# Signal Lab Observability

Полная observability инфраструктура для Signal Lab, включающая метрики, логи и трейсинг.

## Компоненты

### Prometheus (порт 9090)
- Сбор метрик из NestJS приложения
- Метрики сценариев: количество запусков, длительность, ошибки
- HTTP метрики: количество запросов, время ответа

### Grafana (порт 3000)
- Визуализация метрик и логов
- Предустановленный dashboard "Signal Lab Overview"
- Credentials: `admin` / `admin`

### Loki (порт 3100)
- Сбор структурированных логов
- Интеграция с Winston logger
- Поиск и фильтрация логов в Grafana

### Sentry
- Отслеживание ошибок и исключений
- Контекст выполнения сценариев
- Настраивается через переменные окружения

## Быстрый старт

```bash
# Запустить всю инфраструктуру
docker-compose -f docker-compose.dev.yml up -d

# Проверить статус
docker-compose -f docker-compose.dev.yml ps

# Просмотр логов
docker-compose -f docker-compose.dev.yml logs -f grafana
```

## Доступ к сервисам

- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Loki**: http://localhost:3100

## Метрики приложения

### Scenario Metrics
- `scenario_executions_total` - Общее количество запусков сценариев
- `scenario_duration_seconds` - Длительность выполнения сценариев
- `scenario_errors_total` - Количество ошибок в сценариях

### HTTP Metrics
- `http_requests_total` - Общее количество HTTP запросов
- `http_request_duration_seconds` - Длительность HTTP запросов

## Grafana Dashboard

Dashboard "Signal Lab Overview" включает:
1. **Scenario Execution Rate** - Частота запуска сценариев
2. **Total Scenarios Executed** - Общее количество выполненных сценариев
3. **Scenario Duration (p95, p50)** - Перцентили длительности
4. **Scenario Error Rate** - Частота ошибок
5. **Application Logs** - Логи приложения из Loki

## Конфигурация

### Prometheus
Конфигурация: `observability/prometheus/prometheus.yml`
- Scrape interval: 15s
- Target: `host.docker.internal:3001/api/v1/core/metrics`

### Loki
Конфигурация: `observability/loki/loki-config.yml`
- Storage: filesystem
- Retention: 168h (7 days)

### Grafana
- Datasources: `observability/grafana/provisioning/datasources/`
- Dashboards: `observability/grafana/dashboards/`

## Troubleshooting

### Prometheus не видит метрики
1. Проверьте, что приложение запущено на порту 3001
2. Проверьте endpoint: `curl http://localhost:3001/api/v1/core/metrics`
3. Проверьте targets в Prometheus: http://localhost:9090/targets

### Loki не получает логи
1. Проверьте переменную окружения `LOKI_HOST`
2. Проверьте логи Loki: `docker logs signal-lab-loki`
3. Убедитесь, что приложение использует правильный конфиг

### Grafana не показывает данные
1. Проверьте datasources: Configuration → Data Sources
2. Проверьте, что Prometheus и Loki доступны
3. Проверьте временной диапазон в dashboard
