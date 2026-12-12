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
- **Frontend/** consume la API, gestiona los filtros, guarda temporalmente las respuestas y presenta 8 indicadores,
  6 gráficos de tipos distintos y 2 tablas agregadas.
- **specs/** contiene la especificación, el plan y las tareas de cada funcionalidad (desarrollo guiado por
  especificaciones con agentes de IA).

## Qué responde el dashboard
| Pregunta de la Coordinación | Visualización |
|---|---|
| ¿Cuántos estudiantes hay, cuántos en riesgo, cómo va su PAPA y su avance? | Indicadores clave |
| ¿Qué proporción está activa, en riesgo, de intercambio o egresada? | Dona |
| ¿Cuántos tienen un PAPA por debajo del umbral de alerta (3,0)? | Histograma |
| ¿Cuántos estudiantes de cada cohorte siguen y cuántos están en riesgo? | Barras apiladas |
| ¿Las cohortes avanzan al ritmo esperado? ¿Alguna tiene un PAPA preocupante? | Barras + línea |
| ¿Qué factores de riesgo se detectan más y cuántos siguen sin atenderse? | Barras horizontales |
| ¿En qué experiencias más allá del aula participan? | Radar |
| ¿Qué modalidades de grado eligen y dónde hacen sus prácticas? | Tablas agregadas |

Todo se puede filtrar por **cohorte de ingreso** y **estado del estudiante**.

## Privacidad
El dashboard no requiere autenticación, así que:
- la API **nunca** envía datos que identifiquen a un estudiante (nombre, documento, código, contacto, títulos,
  empresas, textos de alertas o apreciaciones); una prueba automática recorre todos los endpoints para comprobarlo;
- si un grupo filtrado tiene **menos de 5 estudiantes**, no se publican promedios ni alertas, porque describirían a
  personas concretas; el frontend lo indica como «Información protegida».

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
