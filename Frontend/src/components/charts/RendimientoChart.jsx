import {
  Bar, CartesianGrid, ComposedChart, Legend, Line, Rectangle, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero, fmtPapa, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

/** Barras + línea: avance y PAPA promedio de cada cohorte (GET /rendimiento/por-cohorte). */
export default function RendimientoChart({ filtros }) {
  const query = useApi('rendimiento/por-cohorte', { estado: filtros.estado })
  const umbral = query.meta?.papa_alerta ?? 3
  const atenuar = (cohorte) => Boolean(filtros.cohorte) && cohorte !== filtros.cohorte
  const haySuprimidas = (query.data ?? []).some((fila) => fila.suprimido)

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
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ComposedChart data={query.data ?? []} margin={{ top: 8, right: 0, left: -12, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="cohorte" {...axisProps} angle={-35} textAnchor="end" height={50} interval={0} />
          <YAxis yAxisId="avance" {...axisProps} domain={[0, 100]} unit=" %" />
          <YAxis yAxisId="papa" orientation="right" {...axisProps} domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
          <Tooltip
            {...tooltipProps}
            formatter={(valor, nombre) => [nombre === 'PAPA promedio' ? fmtPapa(valor) : fmtPorcentaje(valor), nombre]}
          />
          <Legend {...legendProps} />
          <ReferenceLine
            yAxisId="papa"
            y={umbral}
            stroke={COLORS.alerta}
            strokeDasharray="4 4"
            label={{ value: `PAPA ${fmtPapa(umbral)}`, position: 'insideBottomRight', fill: COLORS.alerta, fontSize: 12 }}
          />
          <Bar
            yAxisId="avance"
            dataKey="avance_promedio"
            name="Avance promedio"
            fill={COLORS.hilo}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
            shape={(props) => <Rectangle {...props} fillOpacity={atenuar(props.payload.cohorte) ? 0.3 : 0.85} />}
          />
          <Line
            yAxisId="papa"
            dataKey="papa_promedio"
            name="PAPA promedio"
            stroke={COLORS.hitoTexto}
            strokeWidth={2.5}
            dot={{ r: 3, fill: COLORS.hitoTexto }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
