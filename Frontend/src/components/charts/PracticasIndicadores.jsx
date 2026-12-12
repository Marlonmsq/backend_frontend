import { useApi } from '../../hooks/useApi'
import { fmtDecimal, fmtEntero, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import MiniStats from '../MiniStats'

/** Cobertura, duración y evaluación de las prácticas (GET /practicas/resumen). */
export default function PracticasIndicadores({ filtros }) {
  const query = useApi('practicas/resumen', filtros)
  const data = query.data
  const duracionSuprimida = query.meta?.duracion_suprimida === true

  return (
    <ChartCard
      id="practicas-indicadores"
      titulo="Cobertura y seguimiento"
      pregunta="¿Qué parte del grupo hace prácticas, cuánto duran y se está registrando su evaluación?"
      nota={
        duracionSuprimida
          ? 'Con menos de 5 prácticas la duración promedio no se muestra para proteger la privacidad.'
          : 'Se cuenta si la evaluación existe; su contenido nunca sale del sistema.'
      }
      query={query}
      isEmpty={(d) => d.total === 0}
    >
      {data && (
        <MiniStats
          items={[
            {
              etiqueta: 'Estudiantes con práctica',
              valor: fmtPorcentaje(data.estudiantes_con_practica.porcentaje),
              porcentaje: data.estudiantes_con_practica.porcentaje,
              detalle: `${fmtEntero(data.estudiantes_con_practica.cantidad)} del grupo seleccionado`,
            },
            {
              etiqueta: 'Duración promedio',
              valor: data.duracion_promedio_meses === null ? '—' : `${fmtDecimal(data.duracion_promedio_meses)} meses`,
              detalle: duracionSuprimida ? 'Protegido: pocas prácticas' : 'de las prácticas ya iniciadas',
            },
            {
              etiqueta: 'Con evaluación del jefe',
              valor: fmtPorcentaje(data.con_evaluacion_jefe.porcentaje),
              porcentaje: data.con_evaluacion_jefe.porcentaje,
              detalle: `${fmtEntero(data.con_evaluacion_jefe.cantidad)} de ${fmtEntero(data.total)} prácticas`,
            },
            {
              etiqueta: 'Con evaluación del asesor',
              valor: fmtPorcentaje(data.con_evaluacion_asesor.porcentaje),
              porcentaje: data.con_evaluacion_asesor.porcentaje,
              detalle: `${fmtEntero(data.con_evaluacion_asesor.cantidad)} de ${fmtEntero(data.total)} prácticas`,
            },
          ]}
        />
      )}
    </ChartCard>
  )
}
