# 006 · Plan técnico

## Backend
- `AlertasController::porTipo`: `GROUP BY tipo` con `COUNT(*) FILTER (WHERE NOT atendida)`,
  `COUNT(*) FILTER (WHERE atendida)` y `COUNT(DISTINCT student_id)`.
- `StudentGroup::isTooSmallForSensitiveData()`: `0 < total < min_grupo`. Un grupo vacío no se suprime (no hay nada).
- `DashboardController::suppressed()`: respuesta común de datos protegidos.

## Frontend
- `AlertasChart`: `BarChart` con `layout="vertical"`; abiertas en rojo, atendidas en gris (contraste ≥ 3:1).
