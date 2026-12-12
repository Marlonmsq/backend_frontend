import { Empty, ErrorMessage, Loading, Suppressed } from './StatusMessage'

/**
 * Tarjeta de un gráfico. Muestra la pregunta que responde, resuelve los estados de carga/error/vacío/protegido y
 * ofrece los mismos datos en una tabla (para lectores de pantalla y para quien prefiera leer cifras exactas).
 *
 * `isProtected(data)` marca como protegidos los datos que la API entrega fila por fila con `suprimido: true` (por
 * ejemplo, promedios por cohorte): si todas las filas están protegidas no hay nada que dibujar y se explica por qué.
 */
export default function ChartCard({ id, titulo, pregunta, nota, query, isEmpty, isProtected, tabla, children, className = '' }) {
  const { loading, error, data, meta, reload } = query
  const suprimido = meta?.suprimido === true || Boolean(data && isProtected?.(data))

  let contenido
  if (loading && !data) contenido = <Loading />
  else if (error) contenido = <ErrorMessage error={error} onRetry={reload} />
  else if (suprimido) contenido = <Suppressed motivo={meta?.motivo} />
  else if (isEmpty?.(data)) contenido = <Empty />
  else contenido = children

  const mostrarTabla = !loading && !error && !suprimido && data && !isEmpty?.(data) && tabla

  return (
    <section className={`tarjeta ${className}`} aria-labelledby={`${id}-titulo`} aria-busy={loading}>
      <header className="tarjeta__cabecera">
        <h2 id={`${id}-titulo`} className="tarjeta__titulo">{titulo}</h2>
        {pregunta && <p className="tarjeta__pregunta">{pregunta}</p>}
      </header>
      <div className="tarjeta__cuerpo">{contenido}</div>
      {nota && <p className="tarjeta__nota">{nota}</p>}
      {mostrarTabla && (
        <details className="tarjeta__datos">
          <summary>Ver datos en tabla</summary>
          {tabla}
        </details>
      )}
    </section>
  )
}
