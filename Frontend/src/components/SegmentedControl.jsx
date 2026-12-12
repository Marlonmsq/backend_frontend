/** Selector de una opción entre pocas (botones con aria-pressed). opciones: [{ valor, etiqueta }]. */
export default function SegmentedControl({ opciones, valor, onChange, etiqueta }) {
  return (
    <div className="segmentado" role="group" aria-label={etiqueta}>
      {opciones.map((opcion) => (
        <button
          key={opcion.valor}
          type="button"
          className="segmentado__opcion"
          aria-pressed={opcion.valor === valor}
          onClick={() => onChange(opcion.valor)}
        >
          {opcion.etiqueta}
        </button>
      ))}
    </div>
  )
}
