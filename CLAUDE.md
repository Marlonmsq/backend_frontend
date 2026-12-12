# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Corte 4 deliverable: a **public, read-only dashboard** for the program's Coordinación about student pathways. Two
apps in one repo, plus specs:

- `API/` — Laravel 13 (PHP 8.3) REST API under `/api/v1`, GET only. It reads the PostgreSQL database of the separate
  monolith **"Trayectoria Estudiantil"** (sibling repo `projectweb`, DB `trayectoria_estudiantil`). **No migrations**
  and **no writes**: every model extends `App\Models\ReadOnlyModel`, whose `save()`/`delete()` throw.
- `Frontend/` — React 19 + Vite + Recharts 3 (JavaScript). Talks only to the API (`VITE_API_URL`).
- `specs/NNN-feature/{spec,plan,tasks}.md` — one folder per small feature (course requirement: spec-driven development
  with AI agents). A new feature gets a new numbered folder **before** code is written; keep `specs/README.md` in sync.

## Commands

```bash
# API (Windows/Laragon: PHP is not on PATH; use C:/laragon/bin/php/php-8.3.36-Win32-vs16-x64/php.exe)
cd API
composer install
php artisan serve --port=8001      # 8000 is usually taken by the monolith
php artisan test                   # needs trayectoria_estudiantil_test migrated by the monolith
php artisan test --filter=AlertasTest
vendor/bin/pint                    # code style

# Frontend
cd Frontend
npm install
npm run dev                        # http://localhost:5173
npm test                           # vitest run
npm run lint                       # oxlint
npm run build
```

**OneDrive quirk**: this repo lives in a OneDrive-synced Desktop whose ACL makes PHP's `is_writable()` return false
although writes succeed, so `php artisan package:discover` (run by `composer install`/`dump-autoload`) fails. Workaround:
regenerate the manifests elsewhere and copy them back:
`APP_PACKAGES_CACHE='\Users\<you>\tmp\packages.php' APP_SERVICES_CACHE='\Users\<you>\tmp\services.php' php artisan package:discover`
then copy both files into `API/bootstrap/cache/`.

## Architecture (API)

- **Every endpoint** takes the optional filters `cohorte` (`AAAA-1|2`, must exist) and `estado`
  (`activo|en_riesgo|intercambio|egresado`) through `App\Http\Requests\DashboardFilterRequest`, then builds an
  `App\Support\StudentGroup`. All statistics are computed over `StudentGroup::ids()` (a subquery — never pull student
  rows into PHP). `StudentGroup::latestRecords()` is the most recent `academic_records` row per student
  (PostgreSQL `DISTINCT ON`); PAPA/avance always come from it.
- Controllers live in `app/Http/Controllers/Api/V1/` and extend `DashboardController`, whose `respond()` produces
  `{"data": …, "meta": {"filtros", "total_estudiantes", "generado_en", …}}` and `suppressed()` the privacy response.
- Errors are rendered in `bootstrap/app.php` as `{"error": {"codigo", "mensaje", "detalles"?}}`
  (422/404/405/429/503). Never let a `QueryException` reach the client.
- Domain catalogs (state labels, alert types, thesis modalities/states), the PAPA threshold (3.0), histogram ranges and
  `min_grupo` live in `config/dashboard.php`, mirroring the monolith's values.

## Privacy rules (non-negotiable)

1. No response may contain anything that identifies a student: names, `documento`, `codigo`, contact fields,
   `student_id`, thesis titles, company names, alert `detalle`, internship appraisals. `tests/Feature/PrivacidadTest.php`
   scans every endpoint — **add each new endpoint to its list**.
2. If the filtered group has `0 < n < config('dashboard.min_grupo')` students, averages and sensitive counts (alerts,
   `acompanamiento/*`) are `null`/`[]` with `meta.suprimido = true`. Per-cohort rows apply the same rule row by row;
   Saber Pro is suppressed when it has fewer than `min_grupo` results, and internship average duration when there
   are fewer than `min_grupo` internships.
3. Aggregate in SQL and send only counts/averages; the frontend never receives individual records.

## Architecture (Frontend)

- `src/api/client.js` → `getJson(path, params)`: drops empty params, maps errors to `ApiError` with the API's Spanish
  message, caches responses for 60 s. `src/hooks/useApi.js` wraps it per component (abort on filter change,
  `reload()` skips the cache; `loading` is derived, not stored — oxlint forbids setState in effects).
- Every chart is `src/components/charts/<Name>Chart.jsx` wrapped in `ChartCard`, which handles loading / error with
  retry / empty / "Información protegida" (`meta.suprimido`) and offers the data as a `DataTable` for accessibility.
- The dashboard is split into tabs (`src/components/Tabs.jsx`, ARIA tabs pattern); each tab is a view in `src/views/`
  and `src/views/index.js` defines their order and ids. Only the visible view's charts mount (and fetch).
- Filters and the active tab (`vista`) live in `App.jsx` state and are mirrored to the URL query string.
- Shared chart pieces: `charts/Donut.jsx` (total in the center + HTML legend), `MiniStats`, `SegmentedControl`, `Icon`
  (inline SVG, no icon library). `ChartCard`'s `isProtected(data)` shows «Información protegida» when every row comes
  back `suprimido`. Never use dual-axis charts; legends and tooltips keep series order and use ink-colored text
  (`charts/common.jsx`).
- Colors: `src/colors.js` (hex — SVG attributes don't accept CSS variables), each with ≥ 3:1 contrast on white;
  CSS tokens in `src/index.css` follow the monolith's «El hilo» design system. In Recharts 3 `Cell` is deprecated:
  color individual bars/sectors with the `shape` prop.
- Tests: Vitest + Testing Library in `src/test/`; `mockFetch()` in `src/test/setup.js` fakes the API and `mockApi()`
  answers every endpoint with the realistic shapes in `RESPUESTAS`. In jsdom Recharts draws no SVG (zero size), so
  assert on HTML legends, notes and the data tables.
- Dev-server quirk (OneDrive): rewriting a file in place (`cat > file`) can make Vite cache a half-written module and
  render a blank page; write to a temp file and move it over, or `touch` the file again.

## Tests

API feature tests use `DatabaseTransactions` against `trayectoria_estudiantil_test` and insert fixtures with
`DB::table()` helpers in `tests/TestCase.php` (models are read-only). `TestCase::setUpTraits()` aborts unless the DB
name ends in `_test`.

## Commit convention

Conventional Commits with a required scope, description in Spanish, lowercase:
`type(scope): descripción breve`. Types: `feat`, `fix`, `test`, `docs`, `chore`. Scopes in use: `api`, `frontend`,
`specs`, `repo`. Body paragraphs (if any) also in Spanish. Work happens on the `marlon` branch; **every commit must be
approved by the user before it is made**.
