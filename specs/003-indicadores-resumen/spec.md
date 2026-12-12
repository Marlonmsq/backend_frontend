# 003 · Indicadores clave (KPI)

## Historia de usuario
Como **Coordinación**, quiero ver en la parte superior las cifras más importantes del grupo seleccionado, para saber
en segundos cuántos estudiantes hay, cuántos están en riesgo y cómo va su rendimiento.

## Preguntas que responde
- ¿Cuántos estudiantes tiene el grupo y qué porcentaje está en riesgo?
- ¿Cuál es el PAPA promedio y cuántos están por debajo del umbral de alerta (3,0)?
- ¿Cuánto han avanzado en promedio en su plan de estudios?
- ¿Cuántas alertas tempranas siguen abiertas?
- ¿Qué porcentaje participa en experiencias formativas? ¿Cuántos trabajos de grado y prácticas están en curso?

## Criterios de aceptación
1. `GET /api/v1/resumen` devuelve los 8 indicadores para el grupo filtrado.
2. PAPA y avance usan el **registro académico más reciente** de cada estudiante (no promedian periodos viejos).
3. Una experiencia cuenta solo si está validada, y cada estudiante cuenta una vez.
4. Una práctica está «activa» si ya empezó y no ha terminado (o no tiene fecha de fin).
5. Si el grupo tiene menos de 5 estudiantes: `papa_promedio`, `avance_promedio` y `alertas_abiertas` son `null` y
   `meta.suprimido = true`. El frontend muestra «Protegido: grupo pequeño».
6. Con la base vacía responde ceros, no errores.
7. Las cifras se muestran con formato colombiano (1.508; 3,87; 15,0 %).
