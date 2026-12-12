import { useEffect, useState } from 'react'
import FiltersBar from './components/FiltersBar'
import KpiGrid from './components/KpiGrid'
import GradoPracticasTable from './components/GradoPracticasTable'
import AlertasChart from './components/charts/AlertasChart'
import CohorteChart from './components/charts/CohorteChart'
import DistribucionPapaChart from './components/charts/DistribucionPapaChart'
import EstadoChart from './components/charts/EstadoChart'
import ExperienciasChart from './components/charts/ExperienciasChart'
import RendimientoChart from './components/charts/RendimientoChart'

// Los filtros viven en la URL (?cohorte=2024-1&estado=en_riesgo) para poder compartir o recargar una vista.
function leerFiltros() {
  const params = new URLSearchParams(window.location.search)
  return { cohorte: params.get('cohorte') ?? '', estado: params.get('estado') ?? '' }
}

function escribirFiltros(filtros) {
  const params = new URLSearchParams()
  if (filtros.cohorte) params.set('cohorte', filtros.cohorte)
  if (filtros.estado) params.set('estado', filtros.estado)
  const qs = params.toString()
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
}

export default function App() {
  const [filtros, setFiltros] = useState(leerFiltros)

  useEffect(() => escribirFiltros(filtros), [filtros])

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
        <p className="barra__aviso">Información agregada y anónima: no se muestran datos personales de ningún estudiante.</p>
      </header>

      <main id="contenido" className="contenido">
        <FiltersBar filtros={filtros} onChange={setFiltros} />

        <KpiGrid filtros={filtros} />

        <h2 className="seccion">Población y rendimiento académico</h2>
        <div className="rejilla">
          <EstadoChart filtros={filtros} />
          <DistribucionPapaChart filtros={filtros} />
          <CohorteChart filtros={filtros} />
          <RendimientoChart filtros={filtros} />
        </div>

        <h2 className="seccion">Más allá del historial académico</h2>
        <div className="rejilla">
          <AlertasChart filtros={filtros} />
          <ExperienciasChart filtros={filtros} />
          <GradoPracticasTable filtros={filtros} />
        </div>
      </main>

      <footer className="pie">
        Datos de la base del sistema «Trayectoria Estudiantil», consultados a través de su API REST. Los grupos con menos de
        5 estudiantes no muestran cifras sensibles.
      </footer>
    </>
  )
}
