# 009 · Prácticas profesionales

## Historia de usuario
Como **Coordinación**, quiero saber cuántos estudiantes hacen prácticas, en qué tipo de empresas, cuánto duran y si
se están evaluando, para hacer seguimiento a la vinculación del programa con el sector productivo.

## Preguntas que responde
- ¿Cuántas prácticas están en curso, por iniciar o finalizadas? (**dona**)
- ¿Qué porcentaje del grupo ha hecho o hace una práctica, cuánto duran en promedio y cuántas tienen la evaluación del
  jefe y del asesor registrada? (**indicadores**)
- ¿En qué sectores y en empresas de qué tamaño se hacen? (**barras horizontales** con selector sector / tamaño)
- ¿Cuántas prácticas inician y cuántas están en curso cada semestre? (**área** por periodo)

## Criterios de aceptación
1. `GET /practicas/resumen` devuelve el total de prácticas, los estudiantes con práctica (cantidad y porcentaje del
   grupo), las prácticas por estado (en curso, por iniciar, finalizada), la duración promedio en meses y cuántas
   tienen apreciación del jefe y del asesor registrada.
2. Si hay entre 1 y 4 prácticas (`< min_grupo`), la duración promedio es `null` y `meta.duracion_suprimida = true`:
   el promedio de tan pocas prácticas describiría a personas concretas.
3. `GET /practicas/por-categoria` devuelve las prácticas por sector y por tamaño de la empresa («Sin sector» /
   «Sin tamaño» si falta), con cuántas están en curso.
4. `GET /practicas/por-periodo` devuelve, para cada semestre desde la primera práctica del grupo hasta hoy, cuántas
   prácticas iniciaron y cuántas estuvieron en curso. Los semestres usan la convención del monolito
   (enero-junio = `-1`, julio-diciembre = `-2`).
5. Nunca se envían nombres de empresas, NIT, ciudad, jefes, actividades ni el texto de las apreciaciones: solo si
   existen.
