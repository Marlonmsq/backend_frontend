import { Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { ESTADO_COLORS } from '../../colors'
import { fmtEntero, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { CHART_HEIGHT, tooltipProps } from './common'

/** Gráfico de dona: composición de la población por estado (GET /estudiantes/por-estado). */
export default function EstadoChart({ filtros }) {
  // El filtro de estado no aplica: con él la dona tendría una sola porción.
  const query = useApi('estudiantes/por-estado', { cohorte: filtros.cohorte })
  const conDatos = (query.data ?? []).filter((fila) => fila.cantidad > 0)

  return (
    <ChartCard
      id="estado"
      titulo="Estado de los estudiantes"
      pregunta="¿Qué proporción de estudiantes está activa, en riesgo, de intercambio o egresada?"
      nota="Este gráfico no aplica el filtro de estado."
      query={query}
      isEmpty={(data) => data.every((fila) => fila.cantidad === 0)}
      tabla={
        <DataTable
          caption="Estudiantes por estado"
          columnas={[
            { clave: 'etiqueta', titulo: 'Estado' },
            { clave: 'cantidad', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
            { clave: 'porcentaje', titulo: 'Porcentaje', numerica: true, formato: fmtPorcentaje },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <PieChart>
          <Pie
            data={conDatos}
            dataKey="cantidad"
            nameKey="etiqueta"
            innerRadius="55%"
            outerRadius="85%"
            paddingAngle={1}
            stroke="#FFFFFF"
            isAnimationActive={false}
            shape={(props) => <Sector {...props} fill={ESTADO_COLORS[props.payload.estado]} />}
          />
          <Tooltip
            {...tooltipProps}
            formatter={(valor, nombre, item) => [`${fmtEntero(valor)} (${fmtPorcentaje(item.payload.porcentaje)})`, nombre]}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="leyenda" aria-label="Leyenda">
        {conDatos.map((fila) => (
          <li key={fila.estado}>
            <span className="leyenda__muestra" style={{ background: ESTADO_COLORS[fila.estado] }} aria-hidden="true" />
            {fila.etiqueta}: <strong>{fmtEntero(fila.cantidad)}</strong> ({fmtPorcentaje(fila.porcentaje)})
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}
