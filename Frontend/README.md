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
| Pestaña | Gráfico | Tipo | Endpoint |
|---|---|---|---|
| (todas) | Indicadores clave | 8 tarjetas KPI con ícono | `/resumen` |
| Resumen | Estado de los estudiantes | Dona con total | `/estudiantes/por-estado` |
| Resumen | Estudiantes por cohorte | Barras apiladas | `/estudiantes/por-cohorte` |
| Resumen | Experiencias formativas | Barras horizontales apiladas | `/trayectoria/experiencias` |
| Rendimiento | Distribución del PAPA | Histograma | `/rendimiento/distribucion-papa` |
| Rendimiento | Resultados Saber Pro | Histograma | `/rendimiento/saber-pro` |
| Rendimiento | Avance y rendimiento por cohorte | Dos paneles de un solo eje | `/rendimiento/por-cohorte` |
| Prácticas | Estado de las prácticas | Dona con total | `/practicas/resumen` |
| Prácticas | Cobertura y seguimiento | Indicadores | `/practicas/resumen` |
| Prácticas | ¿Dónde hacen las prácticas? | Barras horizontales, sector / tamaño | `/practicas/por-categoria` |
| Prácticas | Prácticas por semestre | Barras + línea | `/practicas/por-periodo` |
| Trabajo de grado | Estado de los trabajos de grado | Dona con total | `/trayectoria/grado-y-practicas` |
| Trabajo de grado | Modalidades de grado | Barras horizontales apiladas | `/trayectoria/grado-y-practicas` |
| Acompañamiento | Cobertura del acompañamiento | Indicadores | `/acompanamiento/resumen` |
| Acompañamiento | Solicitudes de tutor | Barras horizontales | `/acompanamiento/resumen` |
| Acompañamiento | Tutorías por semestre | Líneas | `/acompanamiento/tutorias-por-periodo` |
| Acompañamiento | Alertas tempranas | Barras horizontales apiladas | `/alertas/por-tipo` |
| Acompañamiento | Solicitudes al comité | Barras horizontales apiladas | `/acompanamiento/solicitudes` |

La pestaña (`?vista=`) y los filtros (cohorte y estado) se guardan en la URL, así que una vista filtrada se puede
compartir. Solo se consultan los endpoints de la pestaña visible.

## Estructura
```
src/api/client.js       Cliente de la API: URL, errores en español (ApiError) y caché de 60 s
src/hooks/useApi.js     Consulta por filtros, cancelación y reintento
src/components/         FiltersBar, KpiGrid, Tabs, ChartCard (estados + tabla de datos), DataTable, MiniStats,
                        SegmentedControl, Icon
src/components/charts/  Un componente por gráfico, más Donut y estilos comunes (common.jsx)
src/views/              Una vista por pestaña; index.js define el orden y el id de cada una
src/colors.js           Paleta «El hilo» con contraste ≥ 3:1
src/index.css           Estilos y diseño responsivo
src/test/               Pruebas
```
