# Skills de AvisosCentro

Una skill es una carpeta con un `SKILL.md` que enseña al agente a hacer un tipo de tarea concreto.
Están guardadas en el repositorio, en `.claude/skills/`, y `AGENTS.md` (apartado 12) dice cuándo usar cada una.

Las cuatro son **propias** (escritas para este proyecto), así que no hay código de terceros que revisar antes de instalarlas.
Se fueron **ampliando durante el desarrollo** con lo que el agente aprendió al fallar (se indica en la última columna).

> Nota de honestidad: las skills se crearon en la misma sesión en la que se usaron, así que Claude Code no las cargó
> solo. El agente **leyó el `SKILL.md` al empezar cada tarea** (regla 10 de `AGENTS.md`) y siguió sus pasos. Al abrir el
> repositorio en una sesión nueva, Claude Code las detecta automáticamente en `.claude/skills/`.

| Skill | Origen | Para qué la usasteis | Tareas del plan | ¿Mejoró el resultado? |
|---|---|---|---|---|
| `testing-angular` | Propia | Escribir las pruebas de cada servicio, componente y página, y ejecutar todas con `ng test --no-watch` antes de cerrar la tarea | T4, T5, T6, T7, T8, T9, T10, T11, T12, T13, T14, T16 | **Sí, pero hubo que corregirla.** Las plantillas (`HttpTestingController`, `setInput`, `localStorage.clear()`) funcionaron a la primera en T5 y T6. En T7 fallaron 2 pruebas (`expected [] to deeply equal [...]`) porque la skill no decía que `whenStable()` no espera a las promesas del servicio; se añadió esa regla y las pruebas nuevas de T8 a T14 la aplicaron sin repetir el fallo. Resultado final: 59 pruebas, 14 archivos. |
| `commits-equipo` | Propia | Formato de los commits (`feat:`, `docs:`…), un commit por tarea, ramas por funcionalidad y comprobaciones antes de commitear | T1 a T18 (todos los commits) | **Sí, con una excepción.** Todos los commits (sin contar los merges) tienen prefijo válido y cada una de las 18 tareas lleva su commit con su número. En T2 el agente commiteó con un `tsc` fallido porque la skill decía *qué* comprobar pero no obligaba a encadenarlo; se añadió la regla 13 a `AGENTS.md` y desde T3 todos los commits van tras `ng test && ng build` con `&&`. |
| `diseno-avisoscentro` | Propia | Aplicar el diseño "tablón de avisos pop" de forma coherente: variables de color, receta de "caja pop", pegatinas y urgente | T6, T8, T9, T10, T11, T12, T13, T15 | **Sí.** Todas las pantallas comparten borde de 2 px, sombra dura, color por tipo y pegatinas giradas, y todos los colores salen de variables CSS. Límites: la revisión final con `grep` encontró **un hexadecimal suelto** que se había colado en T8 (`#dce9f8` en `entrar.component.css`) y se sustituyó por la variable; y la skill no evitó el desbordamiento del filtro a 360 px, que encontró la revisión de T16. (`favicon.svg` usa hexadecimales porque no puede usar variables CSS.) |
| `accesibilidad-web` | Propia | Lista de comprobación al cerrar cada tarea de interfaz y revisión completa en T16 | T9, T12, T13, T14, T16 | **Sí, fue la que más fallos encontró.** Siguiéndola en T13 los formularios salieron con `label`, `aria-invalid` y `aria-describedby` (auditoría: 0 campos sin etiqueta). En T16 su script de contraste calculó 34 combinaciones (todas ≥ 4,5:1) y detectó un **foco naranja con solo 2,29:1** (mínimo 3:1), y la revisión de estructura un salto de `h1` a `h3`; la prueba de T12 había destapado el texto "Faltan5días" sin espacios. |

## Qué se añadió a las skills por los fallos del agente

| Skill | Se añadió | Por qué |
|---|---|---|
| `testing-angular` | Esperar un ciclo de eventos tras `flush()`; registrar el idioma `es` en los specs con `DatePipe` | Fallo de las pruebas de T7 |
| `accesibilidad-web` | Texto partido en varios elementos (sin espacios); script `contraste.js`; foco con 3:1; encabezados sin saltos; medir desbordamiento con `clientWidth` | Fallos de T12 y T16 |

La **skill propia creada por el equipo** que más pesó en el resultado fue `accesibilidad-web`; la que más veces se aplicó, `commits-equipo`.
