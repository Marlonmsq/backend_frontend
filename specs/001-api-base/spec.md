# 001 · Base de la API REST

## Contexto
La Coordinación necesita un dashboard público con estadísticas de la trayectoria de los estudiantes. Los datos ya
existen en la base PostgreSQL del monolito «Trayectoria Estudiantil». Este feature crea el servicio que los expone.

## Historia de usuario
Como **frontend del dashboard**, quiero una API REST de solo lectura con filtros comunes y errores predecibles,
para poder construir gráficos sin conocer la base de datos.

## Criterios de aceptación
1. La API se conecta a la base existente **sin migraciones propias** y **sin poder escribir** en ella.
2. Todos los endpoints viven bajo `/api/v1`, responden JSON con la forma `{"data": ..., "meta": ...}` y aceptan los
   filtros opcionales `cohorte` (formato `AAAA-1` o `AAAA-2`, existente) y `estado` (`activo`, `en_riesgo`,
   `intercambio`, `egresado`).
3. Un filtro inválido responde **422** con `{"error": {"codigo": "parametros_invalidos", "mensaje", "detalles"}}` y
   mensajes en español; un parámetro enviado como arreglo (`estado[]=x`) también es 422, nunca 500.
4. Una ruta inexistente responde **404**, un método distinto de GET **405**, el exceso de peticiones **429** y una
   falla de la base **503**, todos con la misma forma de error y sin exponer SQL, rutas ni credenciales.
5. `GET /api/v1/filtros` entrega las cohortes existentes (de la más reciente a la más antigua), los estados con su
   etiqueta y los periodos con registros académicos.
6. Solo el origen del frontend configurado (`FRONTEND_URL`) puede consumir la API desde el navegador (CORS).
7. Los modelos ocultan los datos personales: serializar un estudiante nunca incluye documento, código ni contacto.

## Fuera de alcance
Autenticación, escritura de datos, migraciones.
