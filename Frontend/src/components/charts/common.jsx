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

// La leyenda conserva el orden de las series (Recharts la ordena alfabéticamente por defecto) y su texto va en tinta:
// la muestra de color identifica la serie; el texto con el color de la serie se lee peor.
export const legendProps = {
  wrapperStyle: { fontSize: 13, color: COLORS.tinta },
  itemSorter: null,
  formatter: (valor) => <span style={{ color: COLORS.tinta }}>{valor}</span>,
}

export const CHART_HEIGHT = 300
