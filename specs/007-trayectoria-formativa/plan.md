# 007 · Plan técnico

## Backend
- `TrayectoriaController::experiencias`: `experiences ⋈ experience_types`, `GROUP BY categoria`, excluye
  `motivo_rechazo IS NOT NULL`; relleno con las categorías del catálogo para que el radar tenga ejes fijos.
- `TrayectoriaController::gradoYPracticas`: `theses GROUP BY modalidad, estado` (pivote en PHP) e
  `internships ⋈ companies GROUP BY sector` con `COUNT(*) FILTER` para las activas.

## Frontend
- `ExperienciasChart`: `RadarChart` con dos series (validadas y pendientes).
- `GradoPracticasTable`: dos `DataTable` en una tarjeta de ancho completo.
