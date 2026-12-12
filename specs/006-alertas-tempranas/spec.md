# 006 · Alertas tempranas

## Historia de usuario
Como **Coordinación**, quiero saber qué factores de riesgo se detectan con más frecuencia y cuántos siguen sin
atenderse, para decidir dónde reforzar el acompañamiento, **sin ver quién tiene cada alerta**.

## Pregunta que responde
¿Qué tipos de alerta (PAPA bajo, caída del PAPA, matrícula sin avance, solicitudes recurrentes, sin tutoría reciente)
son más frecuentes y cuántas están abiertas? (**barras horizontales apiladas**)

## Criterios de aceptación
1. `GET /alertas/por-tipo` devuelve por tipo: alertas abiertas, atendidas y número de estudiantes distintos.
2. Incluye los 5 tipos del catálogo aunque estén en 0 y cualquier tipo nuevo que aparezca en la base.
3. Ordenado de mayor a menor total.
4. **Privacidad**: nunca se envía el campo `detalle` ni identificadores; si el grupo filtrado tiene menos de 5
   estudiantes, `data` es `[]`, `meta.suprimido = true` y `meta.motivo` lo explica. El frontend muestra
   «Información protegida».
