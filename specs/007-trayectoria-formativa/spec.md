# 007 · Trayectoria formativa

## Historia de usuario
Como **Coordinación**, quiero ver la participación de los estudiantes más allá del aula (investigación, vinculación,
eventos, deporte y cultura) y el estado de sus trabajos de grado y prácticas, para valorar la formación integral del
programa.

## Preguntas que responde
- ¿En qué tipos de experiencias formativas participan los estudiantes? (**radar** por categoría)
- ¿Qué modalidades de grado eligen y en qué estado van? (**tabla** modalidad × estado)
- ¿En qué sectores hacen sus prácticas y cuántas están activas? (**tabla** por sector)

## Criterios de aceptación
1. `GET /trayectoria/experiencias` devuelve todas las categorías del catálogo con experiencias validadas, pendientes y
   estudiantes distintos; las rechazadas no cuentan.
2. `GET /trayectoria/grado-y-practicas` devuelve los trabajos de grado por modalidad (las 4 del catálogo) y estado,
   y las prácticas por sector de la empresa («Sin sector» si no lo tiene).
3. No se envían títulos, directores, nombres de empresas, jefes ni apreciaciones.
