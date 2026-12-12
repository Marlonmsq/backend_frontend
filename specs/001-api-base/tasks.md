# 001 · Tareas

- [x] T1 Crear el proyecto Laravel en `API/` y quitar vistas, Vite, migraciones y `User`.
- [x] T2 Configurar `.env.example` (PostgreSQL, locale `es`, `FRONTEND_URL`, `DASHBOARD_MIN_GRUPO`).
- [x] T3 Crear `ReadOnlyModel` y los 9 modelos con relaciones y `$hidden`. — *Prueba:* `ApiBaseTest::test_models_are_read_only`, `test_student_serialization_hides_personal_data`.
- [x] T4 Crear `DashboardFilterRequest` con reglas y mensajes en español. — *Prueba:* `test_invalid_filters_return_422_with_spanish_messages`, `test_unknown_cohort_is_rejected`, `test_array_parameters_are_rejected_instead_of_crashing`.
- [x] T5 Crear `StudentGroup` (grupo filtrado, último registro académico, porcentaje). — *Prueba:* `Unit\StudentGroupTest`.
- [x] T6 Registrar `routes/api.php` y los renders de error JSON. — *Prueba:* `test_unknown_route_returns_json_404`, `test_write_methods_are_not_allowed`.
- [x] T7 Configurar CORS. — *Prueba:* `test_cors_allows_the_configured_frontend_origin`.
- [x] T8 `GET /api/v1/filtros`. — *Prueba:* `test_filtros_lists_cohorts_states_and_terms_with_records`.
- [x] T9 `phpunit.xml` contra `trayectoria_estudiantil_test` con `DatabaseTransactions`; `TestCase` aborta si la base no termina en `_test`.
