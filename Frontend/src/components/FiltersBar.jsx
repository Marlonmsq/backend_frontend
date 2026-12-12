import { useApi } from '../hooks/useApi'
import { ErrorMessage } from './StatusMessage'

/** Filtros globales del dashboard. Las opciones vienen de GET /filtros. */
export default function FiltersBar({ filtros, onChange }) {
  const { data, loading, error, reload } = useApi('filtros')

  if (error) return <ErrorMessage error={error} onRetry={reload} />

  const cambiar = (clave) => (evento) => onChange({ ...filtros, [clave]: evento.target.value })
  const hayFiltros = Boolean(filtros.cohorte || filtros.estado)

  return (
    <form className="filtros" role="search" aria-label="Filtros del dashboard" onSubmit={(e) => e.preventDefault()}>
      <div className="campo">
        <label htmlFor="filtro-cohorte">Cohorte de ingreso</label>
        <select id="filtro-cohorte" value={filtros.cohorte} onChange={cambiar('cohorte')} disabled={loading}>
          <option value="">Todas las cohortes</option>
          {data?.cohortes.map((cohorte) => (
            <option key={cohorte} value={cohorte}>{cohorte}</option>
          ))}
        </select>
      </div>
      <div className="campo">
        <label htmlFor="filtro-estado">Estado del estudiante</label>
        <select id="filtro-estado" value={filtros.estado} onChange={cambiar('estado')} disabled={loading}>
          <option value="">Todos los estados</option>
          {data?.estados.map((estado) => (
            <option key={estado.valor} value={estado.valor}>{estado.etiqueta}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className="boton boton--secundario"
        onClick={() => onChange({ cohorte: '', estado: '' })}
        disabled={!hayFiltros}
      >
        Limpiar filtros
      </button>
    </form>
  )
}
