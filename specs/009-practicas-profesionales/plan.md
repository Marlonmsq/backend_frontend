# 009 · Plan técnico

## Backend
- `PracticasController` (nuevo) con tres acciones sobre `internships ⋈ companies`, siempre con
  `whereIn(student_id, StudentGroup::ids())`.
- Estado de una práctica respecto a hoy: *por iniciar* si `fecha_inicio > hoy`; *finalizada* si `fecha_fin < hoy`;
  si no, *en curso*. Se calcula con `COUNT(*) FILTER` en una sola consulta.
- Duración: `AVG((COALESCE(fecha_fin, hoy) - fecha_inicio) / 30.44)` solo sobre las que ya iniciaron.
- Evaluaciones: `COUNT(*) FILTER (WHERE apreciacion_jefe IS NOT NULL AND TRIM(apreciacion_jefe) <> '')`.
- Por periodo: `generate_series` de semestres (1 de enero / 1 de julio) entre la primera `fecha_inicio` del grupo
  y hoy, con `LEFT JOIN` a las prácticas del grupo y dos `COUNT(*) FILTER` (iniciadas y en curso).
- Catálogo `config('dashboard.estados_practica')` con las etiquetas.

## Frontend
- `PracticasEstadoChart`: dona con la cifra total en el centro y leyenda HTML.
- `PracticasIndicadores`: fila de mini indicadores dentro de una tarjeta.
- `PracticasCategoriaChart`: barras horizontales con un selector segmentado sector / tamaño.
- `PracticasPeriodoChart`: `AreaChart` con dos series (iniciadas y en curso).

## Pruebas
- `PracticasTest`: estados, duración y su supresión, evaluaciones sin texto, categorías y periodos sin huecos.
- `PrivacidadTest`: se agregan los tres endpoints.
