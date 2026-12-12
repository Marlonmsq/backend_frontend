# 002 · Base del frontend

## Historia de usuario
Como **coordinador o coordinadora del programa**, quiero abrir una página sin iniciar sesión, elegir una cohorte y un
estado, y que todo el dashboard se actualice, para entender rápidamente la situación de ese grupo.

## Criterios de aceptación
1. La aplicación React consume exclusivamente la API (`VITE_API_URL`); no tiene datos propios.
2. Los filtros (cohorte y estado) cargan sus opciones desde `GET /filtros`, afectan a todos los gráficos y se reflejan
   en la URL (`?cohorte=2024-1&estado=en_riesgo`) para compartir o recargar la vista. «Limpiar filtros» vuelve al total.
3. Cada tarjeta resuelve sus estados: cargando, error con botón **Reintentar**, sin datos e **información protegida**
   (cuando la API suprime cifras de un grupo pequeño).
4. Si la API no responde, el usuario ve un mensaje claro en español, no una pantalla en blanco.
5. Las respuestas se guardan temporalmente (60 s) para no repetir peticiones al cambiar filtros de ida y vuelta.
6. Accesibilidad: idioma `es`, enlace «Saltar al contenido», etiquetas en los filtros, foco visible, contraste ≥ 4,5:1
   en texto y ≥ 3:1 en elementos gráficos, y cada gráfico ofrece sus datos en una tabla («Ver datos en tabla»).
7. Diseño responsivo: usable desde 360 px de ancho.
