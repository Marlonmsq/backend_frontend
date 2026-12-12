import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { SOLICITUD_COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, gridProps, legendProps, tooltipProps } from './common'

/** Barras horizontales apiladas: solicitudes al comité por tipo y estado (GET /acompanamiento/solicitudes). */
export default function SolicitudesChart({ filtros }) {
  const query = useApi('acompanamiento/solicitudes', filtros)
  const estados = Object.entries(query.meta?.estados_solicitud ?? {})
  const filas = query.data ?? []
  const alto = Math.max(200, filas.length * 44 + 80)

  return (
    <ChartCard
      id="solicitudes"
      titulo="Solicitudes al comité"
      pregunta="¿Qué trámites piden los estudiantes y cómo se están resolviendo?"
      nota="Solo se cuentan las solicitudes; nunca su descripción, observaciones ni el texto de la decisión."
      className="tarjeta--ancha"
      query={query}
      isEmpty={(data) => data.every((fila) => fila.total === 0)}
      tabla={
        <DataTable
          caption="Solicitudes al comité por tipo y estado"
          columnas={[
            { clave: 'tipo', titulo: 'Tipo de solicitud' },
            ...estados.map(([clave, titulo]) => ({ clave, titulo, numerica: true, formato: fmtEntero })),
            { clave: 'total', titulo: 'Total', numerica: true, formato: fmtEntero },
          ]}
          filas={filas}
        />
      }
    >
      <ResponsiveContainer width="100%" height={alto}>
        <BarChart data={filas} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid {...gridProps} horizontal={false} vertical />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="tipo" {...axisProps} width={200} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          {estados.map(([clave, titulo]) => (
            <Bar key={clave} dataKey={clave} name={titulo} stackId="s" fill={SOLICITUD_COLORS[clave]} stroke="#FFFFFF" strokeWidth={2} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
