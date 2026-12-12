import { useApi } from '../hooks/useApi'
import { fmtEntero } from '../format'
import ChartCard from './ChartCard'
import DataTable from './DataTable'

/** Tablas agregadas de trabajos de grado (modalidad × estado) y prácticas (sector) (GET /trayectoria/grado-y-practicas). */
export default function GradoPracticasTable({ filtros }) {
  const query = useApi('trayectoria/grado-y-practicas', filtros)
  const estados = query.meta?.estados_grado ?? {}

  return (
    <ChartCard
      id="grado"
      titulo="Trabajos de grado y prácticas"
      pregunta="¿Qué modalidades de grado eligen los estudiantes, en qué estado van y en qué sectores hacen sus prácticas?"
      nota="Cifras agregadas: no se muestran títulos, directores ni empresas."
      className="tarjeta--ancha"
      query={query}
      isEmpty={(data) => data.trabajos_grado.every((fila) => fila.total === 0) && data.practicas.length === 0}
    >
      {query.data && (
        <div className="dos-tablas">
          <div>
            <h3 className="subtitulo">Trabajos de grado por modalidad</h3>
            <DataTable
              caption="Trabajos de grado por modalidad y estado"
              columnas={[
                { clave: 'etiqueta', titulo: 'Modalidad' },
                ...Object.entries(estados).map(([clave, titulo]) => ({ clave, titulo, numerica: true, formato: fmtEntero })),
                { clave: 'total', titulo: 'Total', numerica: true, formato: fmtEntero },
              ]}
              filas={query.data.trabajos_grado}
            />
          </div>
          <div>
            <h3 className="subtitulo">Prácticas por sector</h3>
            {query.data.practicas.length === 0 ? (
              <p className="estado estado--vacio">No hay prácticas registradas para este grupo.</p>
            ) : (
              <DataTable
                caption="Prácticas por sector de la empresa"
                columnas={[
                  { clave: 'sector', titulo: 'Sector' },
                  { clave: 'cantidad', titulo: 'Prácticas', numerica: true, formato: fmtEntero },
                  { clave: 'activas', titulo: 'Activas hoy', numerica: true, formato: fmtEntero },
                ]}
                filas={query.data.practicas}
              />
            )}
          </div>
        </div>
      )}
    </ChartCard>
  )
}
