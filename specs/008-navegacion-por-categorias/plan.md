# 008 · Plan técnico

## Frontend
- `src/components/Tabs.jsx`: lista de pestañas con `role="tablist"`, `role="tab"`, `aria-selected`,
  `aria-controls` y navegación con flechas (*roving tabindex*).
- `App.jsx`: el estado `vista` se lee y se escribe en la URL junto con `cohorte` y `estado`; un valor desconocido
  vuelve a `resumen`. Cada pestaña es un componente en `src/views/` que monta solo sus gráficos, de modo que los
  gráficos de las demás pestañas no hacen peticiones.

## Riesgos
- Al cambiar de pestaña los gráficos se montan de nuevo: la caché de 60 s del cliente evita repetir peticiones.
