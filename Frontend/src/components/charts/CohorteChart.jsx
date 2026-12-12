import { Bar, BarChart, CartesianGrid, Legend, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { ESTADO_COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

/** Barras apiladas: estudiantes de cada cohorte desglosados por estado (GET /estudiantes/por-cohorte). */
export default function CohorteChart({ filtros }) {
  // Se muestran todas las cohortes para poder compararlas; la cohorte filtrada se resalta.
  const query = useApi('estudiantes/por-cohorte', { estado: filtros.estado })
  const estados = query.meta?.estados ?? {}
  const visibles = Object.keys(estados).filter((estado) => (query.data ?? []).some((fila) => fila[estado] > 0))
  const atenuar = (cohorte) => Boolean(filtros.cohorte) && cohorte !== filtros.cohorte

  return (
    <ChartCard
      id="cohortes"
      titulo="Estudiantes por cohorte de ingreso"
      pregunta="¿Cuántos estudiantes de cada cohorte siguen en el programa y cuántos están en riesgo?"
      nota={filtros.cohorte ? `Se resalta la cohorte ${filtros.cohorte}; se muestran todas para comparar.` : null}
      query={query}
      isEmpty={(data) => data.length === 0}
      tabla={
        <DataTable
          caption="Estudiantes por cohorte y estado"
          columnas={[
            { clave: 'cohorte', titulo: 'Cohorte' },
            ...visibles.map((estado) => ({ clave: estado, titulo: estados[estado], numerica: true, formato: fmtEntero })),
            { clave: 'total', titulo: 'Total', numerica: true, formato: fmtEntero },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={query.data ?? []} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="cohorte" {...axisProps} angle={-35} textAnchor="end" height={50} interval={0} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          {visibles.map((estado) => (
            <Bar
              key={estado}
              dataKey={estado}
              name={estados[estado]}
              stackId="estado"
              fill={ESTADO_COLORS[estado]}
              isAnimationActive={false}
              shape={(props) => <Rectangle {...props} fillOpacity={atenuar(props.payload.cohorte) ? 0.3 : 1} />}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
