# 008 · Navegación por categorías

## Historia de usuario
Como **Coordinación**, quiero que el dashboard esté organizado por temas (resumen, rendimiento, prácticas, trabajos
de grado y acompañamiento), para encontrar rápido la información que necesito sin recorrer una página muy larga.

## Preguntas que responde
- ¿Dónde está la información de cada tema? (**pestañas** por categoría)

## Criterios de aceptación
1. El dashboard muestra cinco pestañas: Resumen, Rendimiento, Prácticas, Trabajo de grado y Acompañamiento.
2. Los filtros de cohorte y estado y los indicadores clave se mantienen visibles en todas las pestañas.
3. La pestaña activa se guarda en la URL (`?vista=practicas`) junto con los filtros, para compartir o recargar la vista.
4. Las pestañas se manejan con teclado (flechas izquierda/derecha, Inicio, Fin) y siguen el patrón ARIA *tabs*.
5. Solo se consultan los endpoints de la pestaña visible.
