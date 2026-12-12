import { Label, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'recharts'
import { COLORS } from '../../colors'
import { fmtEntero, fmtPorcentaje } from '../../format'
import { CHART_HEIGHT, tooltipProps } from './common'

/**
 * Dona con el total en el centro y una leyenda HTML con cifras (la identidad nunca depende solo del color).
 * filas: [{ clave, etiqueta, cantidad }]; colores: { [clave]: hex }.
 */
export default function Donut({ filas, colores, etiquetaTotal, height = CHART_HEIGHT }) {
  const total = filas.reduce((suma, fila) => suma + fila.cantidad, 0)
  const conDatos = filas.filter((fila) => fila.cantidad > 0)
  const porcentaje = (cantidad) => (total > 0 ? (cantidad * 100) / total : 0)

  return (
    <>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={conDatos}
            dataKey="cantidad"
            nameKey="etiqueta"
            innerRadius="58%"
            outerRadius="85%"
            paddingAngle={conDatos.length > 1 ? 1 : 0}
            stroke="#FFFFFF"
            strokeWidth={conDatos.length > 1 ? 2 : 0}
            isAnimationActive={false}
            shape={(props) => <Sector {...props} fill={colores[props.payload.clave] ?? COLORS.neutro} />}
          >
            <Label
              position="center"
              content={({ viewBox }) => (
                <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="central">
                  <tspan x={viewBox.cx} dy="-0.4em" fontSize="28" fontWeight="700" fill={COLORS.tinta}>{fmtEntero(total)}</tspan>
                  <tspan x={viewBox.cx} dy="1.6em" fontSize="13" fill={COLORS.texto2}>{etiquetaTotal}</tspan>
                </text>
              )}
            />
          </Pie>
          <Tooltip
            {...tooltipProps}
            formatter={(valor, nombre) => [`${fmtEntero(valor)} (${fmtPorcentaje(porcentaje(valor))})`, nombre]}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="leyenda" aria-label="Leyenda">
        {filas.map((fila) => (
          <li key={fila.clave} className={fila.cantidad === 0 ? 'leyenda__item--cero' : undefined}>
            <span className="leyenda__muestra" style={{ background: colores[fila.clave] ?? COLORS.neutro }} aria-hidden="true" />
            {fila.etiqueta}: <strong>{fmtEntero(fila.cantidad)}</strong> ({fmtPorcentaje(porcentaje(fila.cantidad))})
          </li>
        ))}
      </ul>
    </>
  )
}
