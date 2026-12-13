# SUPER MARIO: 3-SAT CHALLENGE

Proyecto universitario del Grupo 1, conformado por tres integrantes, para el curso Análisis y Complejidad de Algoritmos. El producto será un juego de plataformas 2D original que usa 3‑SAT como mecánica. Esta etapa prepara el entorno y los criterios de aceptación. La elección de TypeScript está sujeta al lenguaje que exija el docente.

## Reglas obligatorias

1. Bloquea el avance a otra versión mientras la anterior tenga errores críticos abiertos. Considera críticos los veredictos SAT/UNSAT incorrectos, las victorias sin asignación completa y válida, los atajos que otorgan victoria, los fallos de arranque y los bloqueos que impiden terminar un nivel publicado.
2. Ejecuta las pruebas unitarias, de integración y funcionales aplicables antes de aprobar una versión jugable. Comprueba también el tipado y la compilación de producción. Registra el comando, el resultado y la evidencia. Una prueba bloqueada queda pendiente y mantiene abierta la entrega que dependa de ella.
3. Mantén el dominio 3-SAT independiente de Phaser, DOM, entradas y almacenamiento. Conserva la fórmula, la asignación y el estado del nivel detrás de una interfaz que puedan usar la escena y el HUD.
4. Verifica cada fórmula SAT con un testigo y cada fórmula UNSAT con enumeración exhaustiva, búsqueda completa justificada o prueba formal. Registra semilla y evidencia cuando corresponda. Clasifica una búsqueda interrumpida o limitada como indeterminada.
5. Autoriza la victoria mediante la regla del nivel al confirmar la meta con una asignación completa y satisfactoria. Prueba colisiones, rutas fuera del mapa, entradas repetidas, reintentos y eventos que llegan desde una escena anterior.
6. Identifica prototipos y simulaciones como tales. Declara una funcionalidad completada únicamente tras comprobar su comportamiento en el punto de entrada previsto.
7. Registra los cambios verificables con commits locales de Git. Etiqueta las versiones jugables después de pasar sus pruebas obligatorias. Actualiza [progress.md](progress.md) con avances, errores, resultados, decisiones y pendientes.
8. Usa personajes, niveles, gráficos, tipografías y audio originales o con licencia compatible. Registra origen, autoría, licencia y atribución por recurso. Diseña la identidad del juego y sus niveles desde cero.
9. Mantén módulos con responsabilidades claras, dependencias unidireccionales y nombres legibles. Conserva el lockfile de las dependencias al activar el stack web.
10. Trabaja de forma autónoma dentro de los permisos concedidos. Conserva el sandbox, las políticas de ejecución y las protecciones de seguridad. Registra los bloqueos técnicos y completa lo que pueda verificarse con los permisos disponibles.

## Skills del proyecto

Consulta el `SKILL.md` correspondiente al iniciar un cambio en cada área. Las rutas están versionadas con el proyecto.

| Área | Skill |
| --- | --- |
| Fórmulas, evaluación y búsqueda | [sat3-algorithm-engine](skills/sat3-algorithm-engine/SKILL.md) |
| Fórmulas por semilla y niveles | [sat3-level-generator](skills/sat3-level-generator/SKILL.md) |
| Pruebas, colisiones y aceptación | [game-qa-validator](skills/game-qa-validator/SKILL.md) |
| Análisis y medición | [academic-complexity-analysis](skills/academic-complexity-analysis/SKILL.md) |

El [informe de preparación](preparacion.md) define la arquitectura, los casos matemáticos y las pruebas obligatorias.
