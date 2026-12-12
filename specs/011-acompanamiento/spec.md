# 011 · Acompañamiento estudiantil

## Historia de usuario
Como **Coordinación**, quiero ver cuánto acompañamiento reciben los estudiantes (tutores asignados, tutorías y
solicitudes al comité), junto con las alertas tempranas, para saber si el apoyo llega a quienes lo necesitan.

## Preguntas que responde
- ¿Qué porcentaje del grupo tiene tutor asignado y cuántos han tenido al menos una tutoría? (**indicadores**)
- ¿En qué estado están las solicitudes de tutor? (**barras**)
- ¿Cuántas tutorías se hacen cada semestre y a cuántos estudiantes llegan? (**línea** por periodo)
- ¿Qué solicitudes llegan al comité y cómo se resuelven? (**barras apiladas** tipo × estado)
- Alertas tempranas por tipo (gráfico existente del feature 006, ahora en esta pestaña).

## Criterios de aceptación
1. `GET /acompanamiento/resumen` devuelve estudiantes con tutor asignado, estudiantes con al menos una tutoría,
   total de tutorías y solicitudes de tutor por estado (catálogo del monolito: pendiente, aceptada, rechazada,
   retirada, revocada).
2. `GET /acompanamiento/tutorias-por-periodo` devuelve tutorías y estudiantes distintos por semestre, sin huecos entre
   el primer y el último semestre con tutorías.
3. `GET /acompanamiento/solicitudes` devuelve, por tipo de solicitud del catálogo, cuántas están radicadas, en revisión,
   aprobadas, rechazadas, aplazadas o con otra decisión.
4. Es información sensible: si el grupo tiene `0 < n < min_grupo` estudiantes, los tres endpoints responden con
   `meta.suprimido = true` y sin cifras.
5. Nunca se envían motivos, observaciones, compromisos, mensajes, descripciones ni decisiones en texto libre, ni
   quién es el tutor.
6. Las tutorías y solicitudes borradas (`deleted_at`) no cuentan.
