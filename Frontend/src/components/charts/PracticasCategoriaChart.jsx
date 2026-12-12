import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import SegmentedControl from '../SegmentedControl'
import { axisProps, gridProps, legendProps, tooltipProps } from './common'

const CATEGORIAS = [
  { valor: 'sector', etiqueta: 'Sector', titulo: 'Sector de la empresa' },
  { valor: 'tamano', etiqueta: 'Tamaño', titulo: 'Tamaño de la empresa' },
]

/** Barras horizontales apiladas: prácticas por sector o tamaño de la empresa (GET /practicas/por-categoria). */
export default function PracticasCategoriaChart({ filtros }) {
  const query = useApi('practicas/por-categoria', filtros)
  const [categoria, setCategoria] = useState('sector')
  const { titulo } = CATEGORIAS.find((c) => c.valor === categoria)
  const filas = (query.data?.[categoria] ?? []).map((fila) => ({ ...fila, otras: fila.cantidad - fila.en_curso }))
  const alto = Math.max(160, filas.length * 44 + 70)

  return (
    <ChartCard
      id="practicas-categoria"
      titulo="¿Dónde hacen las prácticas?"
      pregunta="¿En qué sectores y en empresas de qué tamaño se vinculan los estudiantes?"
      nota="No se muestran nombres de empresas: solo su sector y tamaño."
      query={query}
      isEmpty={(data) => data.sector.length === 0}
      tabla={
        <DataTable
          caption={`Prácticas por ${titulo.toLowerCase()}`}
          columnas={[
            { clave: 'categoria', titulo },
            { clave: 'cantidad', titulo: 'Prácticas', numerica: true, formato: fmtEntero },
            { clave: 'en_curso', titulo: 'En curso', numerica: true, formato: fmtEntero },
          ]}
          filas={filas}
        />
      }
    >
      <SegmentedControl opciones={CATEGORIAS} valor={categoria} onChange={setCategoria} etiqueta="Agrupar prácticas por" />
      <ResponsiveContainer width="100%" height={alto}>
        <BarChart data={filas} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid {...gridProps} horizontal={false} vertical />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="categoria" {...axisProps} width={130} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          <Bar dataKey="en_curso" name="En curso" stackId="p" fill={COLORS.hilo} stroke="#FFFFFF" strokeWidth={2} isAnimationActive={false} />
          <Bar dataKey="otras" name="Finalizadas o por iniciar" stackId="p" fill={COLORS.neutro} stroke="#FFFFFF" strokeWidth={2} radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
