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

// Estados de una práctica respecto a hoy.
export const PRACTICA_COLORS = {
  en_curso: COLORS.hilo,
  por_iniciar: COLORS.hitoTexto,
  finalizada: COLORS.logro,
}

// Estados de un trabajo de grado: lo cancelado se atenúa en gris.
export const ESTADO_GRADO_COLORS = {
  en_desarrollo: COLORS.hilo,
  en_evaluacion: COLORS.hitoTexto,
  finalizado: COLORS.logro,
  cancelado: COLORS.neutro,
}

// Solicitudes al comité: en trámite (gris, azul) y decisión tomada (verde, rojo, café, violeta).
export const SOLICITUD_COLORS = {
  radicada: COLORS.neutro,
  en_revision: COLORS.hilo,
  aprobada: COLORS.logro,
  rechazada: COLORS.alerta,
  aplazada: COLORS.hitoTexto,
  con_decision: COLORS.brote,
}

// Solicitudes de tutor.
export const SOLICITUD_TUTOR_COLORS = {
  pendiente: COLORS.hitoTexto,
  aceptada: COLORS.logro,
  rechazada: COLORS.alerta,
  cancelada: COLORS.neutro,
  revocada: COLORS.brote,
}
