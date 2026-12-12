# 005 · Rendimiento académico

## Historia de usuario
Como **Coordinación**, quiero comparar el avance y el PAPA de las cohortes y ver cuántos estudiantes están por
debajo del umbral de alerta, para priorizar acompañamiento académico.

## Preguntas que responde
- ¿Las cohortes avanzan en su plan de estudios al ritmo esperado? ¿Alguna tiene un PAPA promedio preocupante?
  (**barras + línea**, dos ejes)
- ¿Cuántos estudiantes tienen un PAPA por debajo de 3,0? (**histograma** por rangos)

## Criterios de aceptación
1. `GET /rendimiento/por-cohorte` devuelve, por cohorte, el número de estudiantes y el PAPA y avance promedio
   calculados con el **registro más reciente** de cada uno.
2. Una cohorte con menos de 5 estudiantes devuelve `papa_promedio` y `avance_promedio` en `null` y `suprimido: true`:
   su «promedio» sería la nota de una persona. El gráfico lo explica en una nota.
3. `GET /rendimiento/distribucion-papa` devuelve 5 rangos (menos de 3,0; 3,0–3,4; 3,5–3,9; 4,0–4,4; 4,5–5,0) con su
   conteo; el rango bajo el umbral va marcado y se pinta en rojo.
4. El umbral (3,0) se dibuja como línea de referencia en el gráfico de cohortes.

## Decisión de alcance
Se consideró una serie «evolución por periodo», pero en la base actual casi todos los registros académicos (508 de 514) son del
periodo vigente: la línea no informaría nada. La comparación por cohorte responde la misma pregunta con los datos que
existen.
