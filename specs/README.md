# Especificaciones del dashboard

Cada funcionalidad del dashboard se desarrolló como un *feature* pequeño, siguiendo el ciclo de desarrollo
guiado por especificaciones con agentes de IA:

1. **`spec.md`** — qué se construye y por qué: historia de usuario, preguntas que responde, criterios de aceptación
   y restricciones (privacidad incluida). No habla de tecnología.
2. **`plan.md`** — cómo se construye: endpoints, consultas, componentes, decisiones técnicas y riesgos.
3. **`tasks.md`** — la lista de tareas pequeñas y verificables que el agente ejecutó, con su prueba asociada.

| # | Feature | Backend | Frontend |
|---|---------|---------|----------|
| 001 | [Base de la API](001-api-base/spec.md) | Proyecto Laravel, modelos de solo lectura, filtros, errores JSON, CORS, `GET /filtros` | — |
| 002 | [Base del frontend](002-frontend-base/spec.md) | — | Proyecto React, cliente de la API con caché, filtros, estados de carga/error |
| 003 | [Indicadores clave](003-indicadores-resumen/spec.md) | `GET /resumen` | Tarjetas KPI |
| 004 | [Composición de la población](004-composicion-estudiantes/spec.md) | `GET /estudiantes/por-estado`, `GET /estudiantes/por-cohorte` | Dona y barras apiladas |
| 005 | [Rendimiento académico](005-rendimiento-academico/spec.md) | `GET /rendimiento/por-cohorte`, `GET /rendimiento/distribucion-papa` | Barras + línea e histograma |
| 006 | [Alertas tempranas](006-alertas-tempranas/spec.md) | `GET /alertas/por-tipo` | Barras horizontales apiladas |
| 007 | [Trayectoria formativa](007-trayectoria-formativa/spec.md) | `GET /trayectoria/experiencias`, `GET /trayectoria/grado-y-practicas` | Radar y tablas agregadas |
| 008 | [Navegación por categorías](008-navegacion-por-categorias/spec.md) | — | Pestañas accesibles con la vista en la URL |
| 009 | [Prácticas profesionales](009-practicas-profesionales/spec.md) | `GET /practicas/resumen`, `GET /practicas/por-categoria`, `GET /practicas/por-periodo` | Dona, indicadores, barras por sector/tamaño y área por periodo |
| 010 | [Trabajos de grado](010-trabajos-de-grado/spec.md) | — (reutiliza `GET /trayectoria/grado-y-practicas`) | Barras apiladas y dona por estado |
| 011 | [Acompañamiento estudiantil](011-acompanamiento/spec.md) | `GET /acompanamiento/resumen`, `GET /acompanamiento/tutorias-por-periodo`, `GET /acompanamiento/solicitudes` | Indicadores, línea de tutorías y barras de solicitudes |
| 012 | [Resultados Saber Pro](012-saber-pro/spec.md) | `GET /rendimiento/saber-pro` | Histograma |
| 013 | [Mejoras visuales](013-mejoras-visuales/spec.md) | — | Íconos, encabezado, donas con total, experiencias en barras |

## Reglas que aplican a todos los features

- **Dashboard público**: no hay autenticación, así que ninguna respuesta puede contener datos que identifiquen a un
  estudiante (nombre, documento, código, contacto, títulos de trabajos, empresas, textos libres).
- **Grupo mínimo**: si el grupo filtrado tiene menos de `DASHBOARD_MIN_GRUPO` (5) estudiantes, la API no publica
  promedios ni cifras sensibles (alertas, acompañamiento, Saber Pro), porque describirían a personas concretas.
- **El backend calcula**: la API agrega en PostgreSQL y envía solo cifras; el frontend nunca recibe registros individuales.
- **Solo lectura**: la API no tiene migraciones ni escribe en la base del monolito.
