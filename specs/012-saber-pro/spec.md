# 012 · Resultados Saber Pro

## Historia de usuario
Como **Coordinación**, quiero conocer cómo se distribuyen los puntajes globales de Saber Pro de los estudiantes, para
relacionar la formación del programa con la evaluación externa.

## Preguntas que responde
- ¿Cuántos estudiantes hay en cada rango de puntaje global? (**histograma**)
- ¿Cuál es el puntaje promedio y cuántos estudiantes lo han presentado? (**indicador** en la tarjeta)

## Criterios de aceptación
1. `GET /rendimiento/saber-pro` usa el resultado más reciente de cada estudiante del grupo y devuelve los rangos de
   `config('dashboard.rangos_saber_pro')` con su cantidad, el promedio global y los estudiantes con resultado.
2. Si hay entre 1 y 4 estudiantes con resultado, no se publica nada (`meta.suprimido = true`): cada barra
   describiría a una persona.
3. No se envía el detalle por competencias (`resultados_json`) ni la fecha de presentación.
