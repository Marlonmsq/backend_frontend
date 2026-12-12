# Frontend · Dashboard de trayectoria estudiantil

Dashboard de Coordinación en **React 19 + Vite + Recharts 3**. Consume la API REST de la carpeta `API/`; no tiene
datos propios ni autenticación.

## Instalación
```bash
cd Frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:8001/api/v1
npm run dev            # http://localhost:5173
```
La API debe estar en ejecución y su `FRONTEND_URL` debe incluir el origen del frontend (CORS).

## Scripts
| Script | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm test` | Pruebas (Vitest + Testing Library) |
| `npm run lint` | Linter (oxlint) |

## Qué muestra
| Sección | Gráfico | Endpoint |
|---|---|---|
| Indicadores clave | 8 tarjetas KPI | `/resumen` |
| Estado de los estudiantes | Dona | `/estudiantes/por-estado` |
| Distribución del PAPA | Histograma | `/rendimiento/distribucion-papa` |
| Estudiantes por cohorte | Barras apiladas | `/estudiantes/por-cohorte` |
| Avance y rendimiento por cohorte | Barras + línea (dos ejes) | `/rendimiento/por-cohorte` |
| Alertas tempranas | Barras horizontales apiladas | `/alertas/por-tipo` |
| Experiencias formativas | Radar | `/trayectoria/experiencias` |
| Trabajos de grado y prácticas | Tablas agregadas | `/trayectoria/grado-y-practicas` |

Los filtros (cohorte y estado) se guardan en la URL, así que una vista filtrada se puede compartir.

## Estructura
```
src/api/client.js       Cliente de la API: URL, errores en español (ApiError) y caché de 60 s
src/hooks/useApi.js     Consulta por filtros, cancelación y reintento
src/components/         FiltersBar, KpiGrid, ChartCard (estados + tabla de datos), DataTable, GradoPracticasTable
src/components/charts/  Un componente por gráfico
src/colors.js           Paleta «El hilo» con contraste ≥ 3:1
src/index.css           Estilos y diseño responsivo
src/test/               Pruebas
```
