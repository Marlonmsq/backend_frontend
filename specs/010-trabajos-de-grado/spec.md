# 010 · Trabajos de grado

## Historia de usuario
Como **Coordinación**, quiero ver de un vistazo qué modalidades de grado eligen los estudiantes y en qué estado van,
para anticipar la carga de evaluación y detectar trabajos estancados o cancelados.

## Preguntas que responde
- ¿Cuántos trabajos hay de cada modalidad y en qué estado? (**barras apiladas** modalidad × estado, en lugar de la tabla)
- ¿Qué proporción está en desarrollo, en evaluación, finalizada o cancelada? (**dona** por estado)

## Criterios de aceptación
1. Se reutiliza `GET /trayectoria/grado-y-practicas` (sin cambios en la API).
2. La tabla de trabajos de grado se reemplaza por los dos gráficos; los datos siguen disponibles en «Ver datos en tabla».
3. Las modalidades del catálogo aparecen aunque estén en cero; las prácticas por sector pasan a la pestaña Prácticas.
