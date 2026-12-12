/** Mensajes de estado de una tarjeta: cargando, error (con reintento), sin datos o datos protegidos. */
export function Loading() {
  return (
    <div className="estado estado--cargando" role="status">
      <span className="spinner" aria-hidden="true" />
      Cargando información…
    </div>
  )
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="estado estado--error" role="alert">
      <p>{error?.message ?? 'Ocurrió un error inesperado.'}</p>
      {onRetry && (
        <button type="button" className="boton boton--secundario" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  )
}

export function Empty({ children = 'No hay datos para los filtros seleccionados.' }) {
  return <p className="estado estado--vacio">{children}</p>
}

export function Suppressed({ motivo }) {
  return (
    <p className="estado estado--protegido">
      <strong>Información protegida.</strong>{' '}
      {motivo ?? 'El grupo seleccionado es muy pequeño; para proteger la privacidad de los estudiantes no se muestran estas cifras.'}
    </p>
  )
}
