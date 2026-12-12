import { fmtPorcentaje } from '../format'

/**
 * Cifras destacadas dentro de una tarjeta. items: [{ etiqueta, valor, detalle?, porcentaje? }]; si hay porcentaje se
 * dibuja una barra de proporción (con su valor en texto para lectores de pantalla).
 */
export default function MiniStats({ items }) {
  return (
    <dl className="mini-stats">
      {items.map((item) => (
        <div key={item.etiqueta} className="mini-stat">
          <dt className="mini-stat__etiqueta">{item.etiqueta}</dt>
          <dd className="mini-stat__valor">{item.valor}</dd>
          {item.porcentaje !== undefined && item.porcentaje !== null && (
            <dd className="proporcion" aria-hidden="true">
              <span className="proporcion__barra" style={{ width: `${Math.min(100, Math.max(0, item.porcentaje))}%` }} />
            </dd>
          )}
          {item.detalle && <dd className="mini-stat__detalle">{item.detalle}</dd>}
          {item.porcentaje !== undefined && item.porcentaje !== null && (
            <dd className="sr-only">{fmtPorcentaje(item.porcentaje)}</dd>
          )}
        </div>
      ))}
    </dl>
  )
}
