# 005 · Plan técnico

## Backend
- `StudentGroup::latestRecords()`: `SELECT DISTINCT ON (student_id) … ORDER BY student_id, fecha_inicio DESC`.
- `RendimientoController::porCohorte`: une el último registro con `students` y agrupa por cohorte.
- `RendimientoController::distribucionPapa`: un solo recorrido con un `COUNT(*) FILTER (WHERE papa >= ? AND papa < ?)`
  por rango (rangos en `config/dashboard.php`).

## Frontend
- `RendimientoChart`: `ComposedChart` con barras de avance (eje izquierdo, 0–100 %), línea de PAPA (eje derecho, 0–5)
  y `ReferenceLine` en el umbral.
- `DistribucionPapaChart`: `BarChart` con etiquetas de valor; color por `shape` según `bajo_umbral`.
