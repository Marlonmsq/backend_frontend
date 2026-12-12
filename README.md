# Dashboard de trayectoria estudiantil · Arquitectura backend + frontend

Corte 4 de *Programación con Tecnologías Web* (2026-2S). Dashboard **público** de seguimiento para la Coordinación del
programa, construido con una arquitectura separada:

```
┌──────────────────────┐   HTTP GET /api/v1/…  (JSON)   ┌──────────────────────┐   SQL (solo lectura)   ┌─────────────────────────┐
│ Frontend/  React 19  │ ─────────────────────────────▶ │ API/  Laravel 13     │ ─────────────────────▶ │ PostgreSQL del monolito │
│ Vite · Recharts      │ ◀───────────────────────────── │ API REST agregada    │ ◀───────────────────── │ trayectoria_estudiantil │
└──────────────────────┘    cifras agregadas, sin PII   └──────────────────────┘                        └─────────────────────────┘
```

- **API/** consulta la base del sistema «Trayectoria Estudiantil», agrega y calcula en PostgreSQL, valida los filtros y
  responde JSON. No tiene migraciones ni escribe en la base.
- **Frontend/** consume la API, gestiona los filtros, guarda temporalmente las respuestas y presenta 8 indicadores y
  los gráficos organizados en cinco pestañas: Resumen, Rendimiento, Prácticas, Trabajo de grado y Acompañamiento.
- **specs/** contiene la especificación, el plan y las tareas de cada funcionalidad (desarrollo guiado por
  especificaciones con agentes de IA).

## Qué responde el dashboard
| Pestaña | Pregunta de la Coordinación | Visualización |
|---|---|---|
| (siempre visible) | ¿Cuántos estudiantes hay, cuántos en riesgo, cómo va su PAPA y su avance? | Indicadores clave |
| Resumen | ¿Qué proporción está activa, en riesgo, de intercambio o egresada? | Dona |
| Resumen | ¿Cuántos estudiantes de cada cohorte siguen y cuántos están en riesgo? | Barras apiladas |
| Resumen | ¿En qué experiencias más allá del aula participan? | Barras horizontales apiladas |
| Rendimiento | ¿Cuántos tienen un PAPA por debajo del umbral de alerta (3,0)? | Histograma |
| Rendimiento | ¿Cómo se distribuyen los puntajes de Saber Pro? | Histograma |
| Rendimiento | ¿Las cohortes avanzan al ritmo esperado? ¿Alguna tiene un PAPA preocupante? | Dos paneles: barras y línea |
| Prácticas | ¿Cuántas prácticas están en curso, por iniciar o finalizadas? | Dona |
| Prácticas | ¿Qué parte del grupo hace prácticas, cuánto duran y se evalúan? | Indicadores |
| Prácticas | ¿En qué sectores y empresas de qué tamaño? | Barras horizontales con selector |
| Prácticas | ¿Cuántas inician y cuántas están en curso cada semestre? | Barras + línea |
| Trabajo de grado | ¿En qué estado están los trabajos de grado? | Dona |
| Trabajo de grado | ¿Qué modalidades eligen y en qué estado va cada una? | Barras horizontales apiladas |
| Acompañamiento | ¿Qué parte del grupo tiene tutor y recibe tutorías? | Indicadores |
| Acompañamiento | ¿Los estudiantes que piden tutor lo consiguen? | Barras horizontales |
| Acompañamiento | ¿Cuántas tutorías hay cada semestre y a cuántos llegan? | Líneas |
| Acompañamiento | ¿Qué factores de riesgo se detectan más y cuántos siguen sin atenderse? | Barras horizontales apiladas |
| Acompañamiento | ¿Qué solicitudes llegan al comité y cómo se resuelven? | Barras horizontales apiladas |

Todo se puede filtrar por **cohorte de ingreso** y **estado del estudiante**.

## Privacidad
El dashboard no requiere autenticación, así que:
- la API **nunca** envía datos que identifiquen a un estudiante (nombre, documento, código, contacto, títulos,
  empresas, textos de alertas o apreciaciones); una prueba automática recorre todos los endpoints para comprobarlo;
- si un grupo filtrado tiene **menos de 5 estudiantes**, no se publican promedios, alertas, acompañamiento ni Saber Pro,
  porque describirían a personas concretas; el frontend lo indica como «Información protegida».

## Puesta en marcha
Requisitos: PHP 8.3+ con `pdo_pgsql`, Composer 2, Node.js 20+, y la base del monolito migrada y con datos.

```bash
# 1. API (terminal 1)
cd API
composer install
cp .env.example .env            # complete DB_USERNAME y DB_PASSWORD
php artisan key:generate
php artisan serve --port=8001

# 2. Frontend (terminal 2)
cd Frontend
npm install
cp .env.example .env
npm run dev                     # http://localhost:5173
```

## Pruebas
```bash
cd API && php artisan test      # 27 pruebas de la API (base trayectoria_estudiantil_test)
cd Frontend && npm test         # 13 pruebas del frontend
```

Más detalle en [API/README.md](API/README.md), [Frontend/README.md](Frontend/README.md) y [specs/](specs/README.md).
