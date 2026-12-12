# 003 · Plan técnico

## Backend
- `ResumenController` (invocable). Una consulta por indicador, todas filtradas con `whereIn(student_id, grupo)`.
- Rendimiento en una sola consulta sobre `StudentGroup::latestRecords()` (DISTINCT ON de PostgreSQL):
  `AVG(papa)`, `AVG(porcentaje_avance)`, `COUNT(*) FILTER (WHERE papa < 3.0)`.

## Frontend
- `KpiGrid` con 8 tarjetas `<dl>`; color de acento por tipo (marca, alerta, experiencias).
- Rejilla de 4 columnas en escritorio y 2 en celular.
