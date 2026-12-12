# 004 · Composición de la población

## Historia de usuario
Como **Coordinación**, quiero ver cómo se reparten los estudiantes por estado y por cohorte de ingreso, para
identificar en qué cohortes se concentra el riesgo.

## Preguntas que responde
- ¿Qué proporción de estudiantes está activa, en riesgo, de intercambio o egresada? (**dona**)
- ¿Cuántos estudiantes de cada cohorte siguen en el programa y cuántos están en riesgo? (**barras apiladas**)

## Criterios de aceptación
1. `GET /estudiantes/por-estado` devuelve los 4 estados (aunque tengan 0) con cantidad y porcentaje.
2. `GET /estudiantes/por-cohorte` devuelve una fila por cohorte, de la más antigua a la más reciente, con el conteo
   de cada estado y el total.
3. La dona **no aplica el filtro de estado** (tendría una sola porción) y lo indica en una nota.
4. Las barras muestran **todas las cohortes** para poder comparar; si hay una cohorte filtrada, se resalta y las demás
   se atenúan.
5. Colores consistentes en todo el dashboard: activo verde, en riesgo rojo, intercambio azul, egresado violeta.
