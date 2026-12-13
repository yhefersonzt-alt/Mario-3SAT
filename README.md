# SUPER MARIO: 3-SAT CHALLENGE

Proyecto académico independiente del Grupo 1 para el curso Análisis y Complejidad de Algoritmos. La campaña de plataformas convierte decisiones booleanas en bifurcaciones y cláusulas 3-SAT en puertas. El laboratorio compara fuerza bruta, Backtracking y DPLL.

La [página de juego](https://yhefersonzt-alt.github.io/Mario-3SAT/) está asociada al despliegue de GitHub Pages de este proyecto. El arte, los niveles y el audio son originales. Consulta [fuentes y licencias](docs/fuentes-recursos.md).

## Ejecutar en local

Con Node.js 26, ejecuta los siguientes comandos desde la raíz del proyecto.

```powershell
npm.cmd ci
npm.cmd run build
.\INICIAR-JUEGO.bat
```

## Verificar

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:native
npm.cmd run build:pages
npm.cmd run test:pages
```

El flujo de Actions compila y comprueba la distribución para `/Mario-3SAT/`. Después de desplegar, Playwright abre esa dirección y reproduce la campaña por teclado. La compilación de escritorio se sigue generando en `dist/`.

- [Manual de juego](docs/manual.md)
- [Diseño y testigos de ambos mundos](docs/mundos.md)
- [Pruebas y limitaciones](docs/pruebas.md)
- [Guía de exposición](docs/exposicion.md)
