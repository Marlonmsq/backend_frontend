import { useApi } from '../hooks/useApi'
import { fmtEntero, fmtPapa, fmtPorcentaje } from '../format'
import Icon from './Icon'
import { ErrorMessage, Loading } from './StatusMessage'

function Kpi({ etiqueta, valor, detalle, icono, tono = 'neutro', proporcion }) {
  const conBarra = proporcion !== undefined && proporcion !== null
  return (
    <div className={`kpi kpi--${tono}`}>
      <dt className="kpi__etiqueta">
        <span className="kpi__icono"><Icon nombre={icono} size={18} /></span>
        {etiqueta}
      </dt>
      <dd className="kpi__valor">{valor}</dd>
      {conBarra && (
        <dd className="proporcion kpi__proporcion" aria-hidden="true">
          <span className="proporcion__barra" style={{ width: `${Math.min(100, Math.max(0, proporcion))}%` }} />
        </dd>
      )}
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
        <Kpi etiqueta="Estudiantes" icono="estudiantes" valor={fmtEntero(data.total_estudiantes)} detalle="en el grupo seleccionado" tono="hilo" />
        <Kpi
          etiqueta="En riesgo"
          icono="riesgo"
          valor={fmtEntero(data.en_riesgo.cantidad)}
          proporcion={data.en_riesgo.porcentaje}
          detalle={`${fmtPorcentaje(data.en_riesgo.porcentaje)} del grupo`}
          tono="alerta"
        />
        <Kpi
          etiqueta="PAPA promedio"
          icono="papa"
          valor={fmtPapa(data.papa_promedio)}
          proporcion={data.papa_promedio === null ? null : (data.papa_promedio / 5) * 100}
          detalle={
            data.papa_promedio === null && meta?.suprimido
              ? protegido
              : `${fmtEntero(data.papa_bajo_umbral.cantidad)} con PAPA menor a ${fmtPapa(data.papa_bajo_umbral.umbral)}`
          }
          tono="hito"
        />
        <Kpi
          etiqueta="Avance promedio"
          icono="avance"
          valor={fmtPorcentaje(data.avance_promedio)}
          proporcion={data.avance_promedio}
          detalle={meta?.suprimido ? protegido : 'del plan de estudios'}
          tono="hilo"
        />
        <Kpi
          etiqueta="Alertas abiertas"
          icono="alertas"
          valor={fmtEntero(data.alertas_abiertas)}
          detalle={meta?.suprimido ? protegido : 'alertas tempranas sin atender'}
          tono="alerta"
        />
        <Kpi
          etiqueta="Con experiencias"
          icono="experiencias"
          valor={fmtPorcentaje(data.con_experiencias_validadas.porcentaje)}
          proporcion={data.con_experiencias_validadas.porcentaje}
          detalle={`${fmtEntero(data.con_experiencias_validadas.cantidad)} con al menos una experiencia validada`}
          tono="brote"
        />
        <Kpi etiqueta="Trabajos de grado" icono="grado" valor={fmtEntero(data.trabajos_grado_en_curso)} detalle="en desarrollo o evaluación" tono="logro" />
        <Kpi etiqueta="Prácticas activas" icono="practicas" valor={fmtEntero(data.practicas_activas)} detalle="en curso hoy" tono="logro" />
      </dl>
    </section>
  )
}
