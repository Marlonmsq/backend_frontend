# 011 · Plan técnico

## Backend
- `AcompanamientoController` (nuevo), con supresión por grupo pequeño en las tres acciones (como `AlertasController`).
- Resumen: `COUNT(DISTINCT student_id)` sobre `tutor_assignments` y `tutorships`; `tutor_requests GROUP BY estado`
  completado con `config('dashboard.estados_solicitud_tutor')`.
- Tutorías por periodo: `GROUP BY` del semestre calculado desde `fecha` (enero-junio = `-1`), y relleno de los
  semestres vacíos en PHP con `App\Support\Periodos::entre()`.
- Solicitudes: `requests ⋈ request_types`; el estado mostrado es `estado` si es `radicada` o `en_revision`, y si no la
  `decision` (`aprobada`, `rechazada`, `aplazada`) o `con_decision`. Catálogo `config('dashboard.estados_solicitud')`.

## Frontend
- `AcompanamientoIndicadores`, `SolicitudesTutorChart`, `TutoriasChart` (`LineChart`), `SolicitudesChart`
  (barras horizontales apiladas) y el `AlertasChart` existente.

## Pruebas
- `AcompanamientoTest`: resumen, periodos sin huecos, estados de solicitudes, exclusión de borrados y supresión.
- `PrivacidadTest`: se agregan los tres endpoints.
