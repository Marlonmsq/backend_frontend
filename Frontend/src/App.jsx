import { useEffect, useState } from 'react'
import FiltersBar from './components/FiltersBar'
import KpiGrid from './components/KpiGrid'
import Tabs from './components/Tabs'
import { fmtFechaHora } from './format'
import { useApi } from './hooks/useApi'
import { esVista, VISTA_INICIAL, VISTAS } from './views'

// Filtros y pestaña viven en la URL (?vista=practicas&cohorte=2024-1&estado=en_riesgo) para compartir o recargar una vista.
function leerEstado() {
  const params = new URLSearchParams(window.location.search)
  const vista = params.get('vista')
  return {
    vista: esVista(vista) ? vista : VISTA_INICIAL,
    filtros: { cohorte: params.get('cohorte') ?? '', estado: params.get('estado') ?? '' },
  }
}

function escribirEstado(vista, filtros) {
  const params = new URLSearchParams()
  if (vista !== VISTA_INICIAL) params.set('vista', vista)
  if (filtros.cohorte) params.set('cohorte', filtros.cohorte)
  if (filtros.estado) params.set('estado', filtros.estado)
  const qs = params.toString()
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
}

export default function App() {
  const [inicial] = useState(leerEstado)
  const [filtros, setFiltros] = useState(inicial.filtros)
  const [vista, setVista] = useState(inicial.vista)

  useEffect(() => escribirEstado(vista, filtros), [vista, filtros])

  const { Componente, etiqueta } = VISTAS.find((v) => v.id === vista)
  // La misma consulta de los indicadores (sale de la caché): solo se usa la hora en que la API calculó las cifras.
  const generadoEn = useApi('resumen', filtros).meta?.generado_en

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="barra">
        <div className="barra__marca">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <div>
            <p className="barra__programa">Trayectoria estudiantil</p>
            <h1 className="barra__titulo">Dashboard de Coordinación</h1>
          </div>
        </div>
        <div className="barra__info">
          <p className="barra__aviso">Información agregada y anónima: no se muestran datos personales de ningún estudiante.</p>
          {generadoEn && <p className="barra__fecha">Datos calculados el {fmtFechaHora(generadoEn)}</p>}
        </div>
      </header>

      <main id="contenido" className="contenido">
        <FiltersBar filtros={filtros} onChange={setFiltros} />

        <KpiGrid filtros={filtros} />

        <Tabs pestanas={VISTAS} activa={vista} onChange={setVista} etiqueta="Categorías del dashboard" />

        <section id={`panel-${vista}`} role="tabpanel" aria-labelledby={`tab-${vista}`} className="panel" tabIndex={0}>
          <h2 className="sr-only">{etiqueta}</h2>
          <Componente filtros={filtros} />
        </section>
      </main>

      <footer className="pie">
        Datos de la base del sistema «Trayectoria Estudiantil», consultados a través de su API REST. Los grupos con menos de
        5 estudiantes no muestran cifras sensibles.
      </footer>
    </>
  )
}
