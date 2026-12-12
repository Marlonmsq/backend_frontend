import {
  Bar, BarChart, CartesianGrid, Line, LineChart, Rectangle, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero, fmtPapa, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, gridProps, tooltipProps } from './common'

const ALTO_PANEL = 170
const margen = { top: 8, right: 8, left: -12, bottom: 0 }

/**
 * Dos paneles con el mismo eje X (cohortes) y un solo eje Y cada uno: avance promedio (%) y PAPA promedio (0 a 5).
 * Antes era un gráfico de doble eje, que sugería relaciones entre las dos escalas que no existen.
 * (GET /rendimiento/por-cohorte)
 */
export default function RendimientoChart({ filtros }) {
  const query = useApi('rendimiento/por-cohorte', { estado: filtros.estado })
  const umbral = query.meta?.papa_alerta ?? 3
  const atenuar = (cohorte) => Boolean(filtros.cohorte) && cohorte !== filtros.cohorte
  const filas = query.data ?? []
  const haySuprimidas = filas.some((fila) => fila.suprimido)

  return (
    <ChartCard
      id="rendimiento"
      titulo="Avance y rendimiento por cohorte"
      pregunta="¿Las cohortes avanzan en su plan de estudios al ritmo esperado? ¿Alguna tiene un PAPA promedio preocupante?"
      nota={
        haySuprimidas
          ? 'Las cohortes con menos de 5 estudiantes no muestran promedios para proteger su privacidad.'
          : 'Promedios calculados con el registro académico más reciente de cada estudiante.'
      }
      className="tarjeta--ancha"
      query={query}
      isEmpty={(data) => data.length === 0}
      isProtected={(data) => data.length > 0 && data.every((fila) => fila.suprimido)}
      tabla={
        <DataTable
          caption="Avance y PAPA promedio por cohorte"
          columnas={[
            { clave: 'cohorte', titulo: 'Cohorte' },
            { clave: 'estudiantes', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
            { clave: 'avance_promedio', titulo: 'Avance promedio', numerica: true, formato: fmtPorcentaje },
            { clave: 'papa_promedio', titulo: 'PAPA promedio', numerica: true, formato: fmtPapa },
          ]}
          filas={filas}
        />
      }
    >
      <h3 className="panel-titulo">Avance promedio en el plan de estudios</h3>
      <ResponsiveContainer width="100%" height={ALTO_PANEL}>
        <BarChart data={filas} margin={margen} syncId="rendimiento">
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="cohorte" {...axisProps} tick={false} height={4} />
          <YAxis {...axisProps} domain={[0, 100]} ticks={[0, 50, 100]} unit=" %" />
          <Tooltip {...tooltipProps} formatter={(valor) => [fmtPorcentaje(valor), 'Avance promedio']} />
          <Bar
            dataKey="avance_promedio"
            name="Avance promedio"
            fill={COLORS.hilo}
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
            shape={(props) => <Rectangle {...props} fillOpacity={atenuar(props.payload.cohorte) ? 0.3 : 1} />}
          />
        </BarChart>
      </ResponsiveContainer>

      <h3 className="panel-titulo">PAPA promedio</h3>
      <ResponsiveContainer width="100%" height={ALTO_PANEL + 40}>
        <LineChart data={filas} margin={margen} syncId="rendimiento">
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="cohorte" {...axisProps} angle={-35} textAnchor="end" height={50} interval={0} />
          <YAxis {...axisProps} domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
          <Tooltip {...tooltipProps} cursor={{ stroke: COLORS.linea }} formatter={(valor) => [fmtPapa(valor), 'PAPA promedio']} />
          <ReferenceLine
            y={umbral}
            stroke={COLORS.alerta}
            strokeDasharray="4 4"
            label={{ value: `Umbral ${fmtPapa(umbral)}`, position: 'insideBottomRight', fill: COLORS.alerta, fontSize: 12 }}
          />
          <Line
            dataKey="papa_promedio"
            name="PAPA promedio"
            stroke={COLORS.hitoTexto}
            strokeWidth={2}
            connectNulls={false}
            dot={{ r: 4, fill: COLORS.hitoTexto, stroke: '#FFFFFF', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
