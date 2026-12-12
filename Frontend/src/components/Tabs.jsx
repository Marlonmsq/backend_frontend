import { useRef } from 'react'

/**
 * Pestañas accesibles (patrón ARIA «tabs» con roving tabindex): clic o flechas izquierda/derecha, Inicio y Fin.
 * pestanas: [{ id, etiqueta }]. Cada panel debe tener id `panel-<id>` y aria-labelledby `tab-<id>`.
 */
export default function Tabs({ pestanas, activa, onChange, etiqueta }) {
  const refs = useRef({})

  function mover(indice) {
    const destino = pestanas[(indice + pestanas.length) % pestanas.length]
    onChange(destino.id)
    refs.current[destino.id]?.focus()
  }

  function onKeyDown(evento, indice) {
    const acciones = { ArrowRight: indice + 1, ArrowLeft: indice - 1, Home: 0, End: pestanas.length - 1 }
    if (!(evento.key in acciones)) return
    evento.preventDefault()
    mover(acciones[evento.key])
  }

  return (
    <div className="pestanas" role="tablist" aria-label={etiqueta}>
      {pestanas.map((pestana, indice) => {
        const seleccionada = pestana.id === activa
        return (
          <button
            key={pestana.id}
            ref={(nodo) => { refs.current[pestana.id] = nodo }}
            type="button"
            role="tab"
            id={`tab-${pestana.id}`}
            aria-selected={seleccionada}
            aria-controls={`panel-${pestana.id}`}
            tabIndex={seleccionada ? 0 : -1}
            className="pestana"
            onClick={() => onChange(pestana.id)}
            onKeyDown={(evento) => onKeyDown(evento, indice)}
          >
            {pestana.etiqueta}
          </button>
        )
      })}
    </div>
  )
}
