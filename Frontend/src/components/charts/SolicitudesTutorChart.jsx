import { Bar, BarChart, CartesianGrid, LabelList, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS, SOLICITUD_TUTOR_COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, gridProps, tooltipProps } from './common'

/** Barras horizontales: solicitudes de tutor por estado (GET /acompanamiento/resumen). */
export default function SolicitudesTutorChart({ filtros }) {
  const query = useApi('acompanamiento/resumen', filtros)
  const filas = Array.isArray(query.data) ? [] : (query.data?.solicitudes_tutor ?? [])

  return (
    <ChartCard
      id="solicitudes-tutor"
      titulo="Solicitudes de tutor"
      pregunta="¿Los estudiantes que piden tutor lo consiguen, o hay solicitudes pendientes o rechazadas?"
      query={query}
      isEmpty={(data) => (data.solicitudes_tutor ?? []).every((fila) => fila.cantidad === 0)}
      tabla={
        <DataTable
          caption="Solicitudes de tutor por estado"
          columnas={[
            { clave: 'etiqueta', titulo: 'Estado' },
            { clave: 'cantidad', titulo: 'Solicitudes', numerica: true, formato: fmtEntero },
          ]}
          filas={filas}
        />
      }
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={filas} layout="vertical" margin={{ top: 4, right: 32, left: 8, bottom: 0 }} barCategoryGap="24%">
          <CartesianGrid {...gridProps} horizontal={false} vertical />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="etiqueta" {...axisProps} width={90} />
          <Tooltip {...tooltipProps} formatter={(valor) => [fmtEntero(valor), 'Solicitudes']} />
          <Bar
            dataKey="cantidad"
            name="Solicitudes"
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
            shape={(props) => <Rectangle {...props} fill={SOLICITUD_TUTOR_COLORS[props.payload.estado] ?? COLORS.neutro} />}
          >
            <LabelList dataKey="cantidad" position="right" fill={COLORS.tinta} fontSize={12} formatter={fmtEntero} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
