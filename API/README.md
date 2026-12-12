# API · Dashboard de trayectoria estudiantil

API REST **pública y de solo lectura** (Laravel 13, PHP 8.3) que calcula las estadísticas del dashboard de
Coordinación a partir de la base PostgreSQL del sistema «Trayectoria Estudiantil». No tiene migraciones: lee las
tablas del monolito mediante modelos Eloquent de solo lectura.

## Requisitos
- PHP 8.3+ con `pdo_pgsql`, Composer 2.
- La base `trayectoria_estudiantil` del monolito, migrada y con datos (`php artisan migrate --seed` en el monolito).
- Para las pruebas, la base `trayectoria_estudiantil_test` migrada con el esquema del monolito.

## Instalación
```bash
cd API
composer install
cp .env.example .env          # complete DB_USERNAME / DB_PASSWORD
php artisan key:generate
php artisan serve --port=8001 # el puerto 8000 suele estar ocupado por el monolito
```
Abra <http://localhost:8001/api/v1/resumen> para comprobarlo.

> **Rendimiento en desarrollo (Windows/Laragon).** `php artisan serve` atiende una petición a la vez. Si el PHP no
> tiene OPcache activo, cada petición tarda ~0,5 s y el dashboard (9 peticiones) tarda unos segundos en cargar.
> Active `zend_extension=opcache` y `opcache.enable_cli=1` en el `php.ini` para acelerarlo.

## Variables de entorno propias
| Variable | Uso | Valor por defecto |
|---|---|---|
| `FRONTEND_URL` | Orígenes autorizados por CORS (separados por coma) | `http://localhost:5173` |
| `DASHBOARD_MIN_GRUPO` | Tamaño mínimo de grupo para publicar promedios y alertas | `5` |

## Contrato
Base: `/api/v1`. Solo `GET`. Límite: 120 peticiones por minuto por IP.

**Filtros comunes** (opcionales, en la query string):

| Parámetro | Valores | Error si… |
|---|---|---|
| `cohorte` | `AAAA-1` o `AAAA-2`, debe existir | formato inválido o cohorte sin estudiantes |
| `estado` | `activo`, `en_riesgo`, `intercambio`, `egresado` | valor fuera de la lista |

**Respuesta correcta**
```json
{ "data": …, "meta": { "filtros": {"cohorte": "2024-1"}, "total_estudiantes": 40, "generado_en": "2026-12-12T01:24:23+00:00" } }
```

**Respuesta de error**
```json
{ "error": { "codigo": "parametros_invalidos", "mensaje": "Los filtros enviados no son válidos.", "detalles": { "cohorte": ["…"] } } }
```
Códigos: `422 parametros_invalidos`, `404 no_encontrado`, `405 metodo_no_permitido`, `429 demasiadas_solicitudes`,
`503 base_de_datos_no_disponible`.

### Endpoints
| Endpoint | Devuelve |
|---|---|
| `GET /filtros` | Cohortes, estados (valor y etiqueta) y periodos con registros |
| `GET /resumen` | Indicadores clave: total, en riesgo, PAPA promedio, PAPA bajo umbral, avance promedio, alertas abiertas, con experiencias validadas, trabajos de grado en curso, prácticas activas |
| `GET /estudiantes/por-estado` | Cantidad y porcentaje por estado |
| `GET /estudiantes/por-cohorte` | Por cohorte: conteo de cada estado y total |
| `GET /rendimiento/por-cohorte` | Por cohorte: estudiantes, PAPA y avance promedio (último registro) |
| `GET /rendimiento/distribucion-papa` | Estudiantes en 5 rangos de PAPA |
| `GET /alertas/por-tipo` | Por tipo de alerta: abiertas, atendidas, estudiantes |
| `GET /trayectoria/experiencias` | Por categoría de experiencia: validadas, pendientes, estudiantes |
| `GET /trayectoria/grado-y-practicas` | Trabajos de grado por modalidad × estado; prácticas por sector |
| `GET /rendimiento/saber-pro` | Rangos del puntaje global de Saber Pro, promedio y cobertura (resultado más reciente) |
| `GET /practicas/resumen` | Prácticas por estado (en curso, por iniciar, finalizada), cobertura, duración promedio y evaluaciones registradas |
| `GET /practicas/por-categoria` | Prácticas por sector y por tamaño de la empresa, con las que están en curso |
| `GET /practicas/por-periodo` | Por semestre: prácticas iniciadas y en curso |
| `GET /acompanamiento/resumen` | Estudiantes con tutor y con tutorías, total de tutorías, solicitudes de tutor por estado |
| `GET /acompanamiento/tutorias-por-periodo` | Por semestre: tutorías y estudiantes atendidos |
| `GET /acompanamiento/solicitudes` | Solicitudes al comité por tipo y estado o decisión |

### Privacidad
- Ninguna respuesta incluye nombres, documentos, códigos, contacto, títulos, empresas ni textos libres.
- Si el grupo filtrado tiene menos de `DASHBOARD_MIN_GRUPO` estudiantes, los promedios, las alertas y el
  acompañamiento se devuelven en `null` (o `data: []`) con `meta.suprimido: true`. En `/rendimiento/por-cohorte` la
  regla se aplica por cohorte; en `/rendimiento/saber-pro`, por número de resultados, y en `/practicas/resumen` la
  duración promedio se oculta si hay menos de 5 prácticas (`meta.duracion_suprimida`).

## Pruebas
```bash
php artisan test   # 38 pruebas; usan DatabaseTransactions sobre trayectoria_estudiantil_test
vendor/bin/pint    # estilo de código
```
`tests/TestCase.php` se niega a correr si la base no termina en `_test`.

## Estructura
```
app/Http/Controllers/Api/V1/   Un controlador por grupo de endpoints (base común: DashboardController)
app/Http/Requests/             DashboardFilterRequest: validación de filtros
app/Support/StudentGroup.php   Grupo filtrado, último registro académico, supresión por tamaño
app/Support/Periodos.php       Semestres por fecha (AAAA-1 / AAAA-2) y series sin huecos
app/Models/                    Modelos de solo lectura (ReadOnlyModel)
config/dashboard.php           Catálogos, umbral de PAPA, rangos y grupo mínimo
bootstrap/app.php              Errores JSON de la API
routes/api.php                 Rutas /api/v1
```
