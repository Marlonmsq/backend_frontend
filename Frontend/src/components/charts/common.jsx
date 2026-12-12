import { COLORS } from '../../colors'

// Estilos compartidos por los gráficos de Recharts (ejes, cuadrícula y tooltip con buen contraste).
export const axisProps = {
  stroke: COLORS.texto2,
  tick: { fill: COLORS.texto2, fontSize: 12 },
  tickLine: false,
}

export const gridProps = { stroke: COLORS.linea, strokeDasharray: '3 3', vertical: false }

export const tooltipProps = {
  contentStyle: { borderRadius: 8, borderColor: COLORS.linea, color: COLORS.tinta, fontSize: 13 },
  labelStyle: { color: COLORS.tinta, fontWeight: 600 },
  cursor: { fill: 'rgba(36, 86, 214, 0.08)' },
}

export const legendProps = { wrapperStyle: { fontSize: 13, color: COLORS.tinta } }

export const CHART_HEIGHT = 300
