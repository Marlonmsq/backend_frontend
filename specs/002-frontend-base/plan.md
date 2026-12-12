# 002 · Plan técnico

## Decisiones
- **Vite + React 19 (JavaScript)** en `Frontend/`; **Recharts 3** para los gráficos.
- `src/api/client.js`: `getJson(path, params)` arma la URL sin filtros vacíos, convierte los errores en `ApiError`
  con el mensaje de la API (o uno propio si no hay conexión) y guarda las respuestas en un `Map` con TTL de 60 s.
- `src/hooks/useApi.js`: ejecuta la consulta al cambiar los filtros, cancela la anterior con `AbortController` y
  expone `{ data, meta, loading, error, reload }`. `loading` se deduce (no se guarda en el estado) y se conservan
  los datos anteriores mientras llega la respuesta nueva, para evitar parpadeos.
- `App.jsx` guarda los filtros en el estado y los sincroniza con la URL mediante `history.replaceState`.
- Componentes comunes: `FiltersBar`, `ChartCard` (estados + tabla de datos), `DataTable`, `StatusMessage`.
- Estilos: CSS plano con los tokens del sistema visual «El hilo» del monolito (`src/index.css`, `src/colors.js`).
  Recharts recibe colores en hexadecimal porque los atributos SVG no aceptan variables CSS.

## Riesgos
- `php artisan serve` atiende una petición a la vez; con 9 endpoints en paralelo la primera carga tarda unos
  segundos en desarrollo. En producción se usa un servidor web real.
