# 001 · Plan técnico

## Decisiones
- **Laravel 13 / PHP 8.3** en la carpeta `API/`, conectado por `.env` a `trayectoria_estudiantil` (PostgreSQL).
- Se eliminan del esqueleto las vistas, Vite, las migraciones y el modelo `User`: la API no los usa.
- **Modelos de solo lectura**: `App\Models\ReadOnlyModel` sobrescribe `save()` y `delete()` para lanzar
  `LogicException`. Un modelo por tabla usada: `Student`, `AcademicTerm`, `AcademicRecord`, `Alert`, `Experience`,
  `ExperienceType`, `Thesis`, `Internship`, `Company`. Los campos personales van en `$hidden`.
- **Filtros**: `App\Http\Requests\DashboardFilterRequest` (FormRequest) valida `cohorte` y `estado` con mensajes en
  español. `App\Support\StudentGroup` traduce los filtros a la consulta de estudiantes que comparten todos los
  endpoints (subconsulta de `id`, sin traer filas a PHP).
- **Errores**: `bootstrap/app.php` registra un render por excepción (`ValidationException`, `NotFoundHttpException`,
  `MethodNotAllowedHttpException`, `ThrottleRequestsException`, `QueryException`) con la forma común `{"error": ...}`.
- **CORS**: `config/cors.php` permite solo GET desde los orígenes de `FRONTEND_URL`.
- **Límite**: `throttle:120,1` por IP en el grupo `/api/v1`.
- **Configuración del dominio**: `config/dashboard.php` replica los catálogos del monolito (etiquetas de estados,
  tipos de alerta, modalidades de grado), el umbral de PAPA (3,0) y el grupo mínimo de privacidad.

## Riesgos
- El esquema pertenece al monolito: si cambia una columna, la API falla con 503. Las pruebas corren contra la base
  `_test` del monolito, migrada con su esquema real, para detectarlo.
