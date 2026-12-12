/** Tabla simple y accesible. columnas: [{ clave, titulo, formato?, numerica? }] */
export default function DataTable({ caption, columnas, filas }) {
  return (
    <div className="tabla-scroll">
      <table className="tabla">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columnas.map((c) => (
              <th key={c.clave} scope="col" className={c.numerica ? 'num' : undefined}>{c.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr key={i}>
              {columnas.map((c, j) =>
                j === 0 ? (
                  <th key={c.clave} scope="row">{c.formato ? c.formato(fila[c.clave], fila) : fila[c.clave]}</th>
                ) : (
                  <td key={c.clave} className={c.numerica ? 'num' : undefined}>
                    {c.formato ? c.formato(fila[c.clave], fila) : fila[c.clave]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
