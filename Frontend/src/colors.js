// Paleta del sistema visual «El hilo» del monolito. Todos los colores de datos tienen contraste ≥ 3:1 sobre blanco
// (requisito WCAG 1.4.11 para elementos gráficos); el texto usa tinta (#101A33) o texto-2 (#4A5578).
export const COLORS = {
  tinta: '#101A33',
  texto2: '#4A5578',
  linea: '#DCE1EC',
  hilo: '#2456D6',
  hitoTexto: '#8A5600',
  brote: '#6D4AE0',
  logro: '#0A6E54',
  alerta: '#B3202D',
  neutro: '#5F6B8A',
}

export const ESTADO_COLORS = {
  activo: COLORS.logro,
  en_riesgo: COLORS.alerta,
  intercambio: COLORS.hilo,
  egresado: COLORS.brote,
}
