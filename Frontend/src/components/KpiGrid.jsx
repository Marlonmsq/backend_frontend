import { useApi } from '../hooks/useApi'
import { fmtEntero, fmtPapa, fmtPorcentaje } from '../format'
import { ErrorMessage, Loading } from './StatusMessage'

function Kpi({ etiqueta, valor, detalle, tono = 'neutro' }) {
  return (
    <div className={`kpi kpi--${tono}`}>
      <dt className="kpi__etiqueta">{etiqueta}</dt>
      <dd className="kpi__valor">{valor}</dd>
      {detalle && <dd className="kpi__detalle">{detalle}</dd>}
    </div>
  )
}

/** Indicadores clave del grupo filtrado (GET /resumen). */
export default function KpiGrid({ filtros }) {
  const { data, meta, loading, error, reload } = useApi('resumen', filtros)

  if (loading && !data) return <Loading />
  if (error) return <ErrorMessage error={error} onRetry={reload} />

  const protegido = 'Protegido: grupo pequeño'

  return (
    <section aria-labelledby="kpi-titulo">
      <h2 id="kpi-titulo" className="sr-only">Indicadores clave</h2>
      <dl className="kpis">
        <Kpi etiqueta="Estudiantes" valor={fmtEntero(data.total_estudiantes)} detalle="en el grupo seleccionado" tono="hilo" />
        <Kpi
          etiqueta="En riesgo"
          valor={fmtEntero(data.en_riesgo.cantidad)}
          detalle={`${fmtPorcentaje(data.en_riesgo.porcentaje)} del grupo`}
          tono="alerta"
        />
        <Kpi
          etiqueta="PAPA promedio"
          valor={fmtPapa(data.papa_promedio)}
          detalle={
            data.papa_promedio === null && meta?.suprimido
              ? protegido
              : `${fmtEntero(data.papa_bajo_umbral.cantidad)} con PAPA menor a ${fmtPapa(data.papa_bajo_umbral.umbral)}`
          }
        />
        <Kpi
          etiqueta="Avance promedio"
          valor={fmtPorcentaje(data.avance_promedio)}
          detalle={meta?.suprimido ? protegido : 'del plan de estudios'}
        />
        <Kpi
          etiqueta="Alertas abiertas"
          valor={fmtEntero(data.alertas_abiertas)}
          detalle={meta?.suprimido ? protegido : 'alertas tempranas sin atender'}
          tono="alerta"
        />
        <Kpi
          etiqueta="Con experiencias"
          valor={fmtPorcentaje(data.con_experiencias_validadas.porcentaje)}
          detalle={`${fmtEntero(data.con_experiencias_validadas.cantidad)} con al menos una experiencia validada`}
          tono="brote"
        />
        <Kpi etiqueta="Trabajos de grado" valor={fmtEntero(data.trabajos_grado_en_curso)} detalle="en desarrollo o evaluación" />
        <Kpi etiqueta="Prácticas activas" valor={fmtEntero(data.practicas_activas)} detalle="en curso hoy" />
      </dl>
    </section>
  )
}
