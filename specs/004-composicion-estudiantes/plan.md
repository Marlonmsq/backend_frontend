# 004 · Plan técnico

## Backend
- `EstudiantesController::porEstado`: `GROUP BY estado` sobre el grupo y relleno con el catálogo de estados.
- `EstudiantesController::porCohorte`: `GROUP BY cohorte, estado` y pivote en PHP (pocas filas: cohortes × estados).
  `meta.estados` lleva las etiquetas para la leyenda.

## Frontend
- `EstadoChart`: `PieChart` con `innerRadius` (dona), color por `shape` (sin `Cell`, obsoleto en Recharts 3) y
  leyenda HTML propia con cantidades y porcentajes.
- `CohorteChart`: `BarChart` con `stackId`; solo apila los estados con datos; atenuación por `fillOpacity`.
