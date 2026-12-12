# 012 · Plan técnico

## Backend
- `RendimientoController::saberPro`: `DISTINCT ON (student_id) … ORDER BY student_id, fecha_presentacion DESC`
  sobre `saber_pro_results` del grupo; un `COUNT(*) FILTER` por rango y `AVG(puntaje_global)` en una sola consulta.

## Frontend
- `SaberProChart`: histograma (`BarChart`) en la pestaña Rendimiento, con el promedio y la cobertura en la nota.

## Pruebas
- `RendimientoTest::test_saber_pro_uses_latest_result_per_student`, `test_saber_pro_is_suppressed_for_few_results`.
- `PrivacidadTest`: se agrega el endpoint.
