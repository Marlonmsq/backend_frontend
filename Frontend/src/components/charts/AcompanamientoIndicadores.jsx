import { useApi } from '../../hooks/useApi'
import { fmtDecimal, fmtEntero, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import MiniStats from '../MiniStats'

/** Cobertura de tutores y tutorías del grupo (GET /acompanamiento/resumen). */
export default function AcompanamientoIndicadores({ filtros }) {
  const query = useApi('acompanamiento/resumen', filtros)
  const data = query.data

  return (
    <ChartCard
      id="acompanamiento-indicadores"
      titulo="Cobertura del acompañamiento"
      pregunta="¿Qué parte del grupo tiene tutor asignado y cuántos estudiantes han recibido tutorías?"
      nota="No se muestran los motivos de las tutorías ni quién es el tutor."
      query={query}
      isEmpty={() => false}
    >
      {data && !Array.isArray(data) && (
        <MiniStats
          items={[
            {
              etiqueta: 'Con tutor asignado',
              valor: fmtPorcentaje(data.estudiantes_con_tutor.porcentaje),
              porcentaje: data.estudiantes_con_tutor.porcentaje,
              detalle: `${fmtEntero(data.estudiantes_con_tutor.cantidad)} estudiantes`,
            },
            {
              etiqueta: 'Con al menos una tutoría',
              valor: fmtPorcentaje(data.estudiantes_con_tutoria.porcentaje),
              porcentaje: data.estudiantes_con_tutoria.porcentaje,
              detalle: `${fmtEntero(data.estudiantes_con_tutoria.cantidad)} estudiantes`,
            },
            {
              etiqueta: 'Tutorías registradas',
              valor: fmtEntero(data.tutorias_total),
              detalle:
                data.estudiantes_con_tutoria.cantidad > 0
                  ? `${fmtDecimal(data.tutorias_total / data.estudiantes_con_tutoria.cantidad)} por estudiante atendido`
                  : 'ningún estudiante atendido aún',
            },
          ]}
        />
      )}
    </ChartCard>
  )
}
