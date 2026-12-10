# Diario de desarrollo

Una entrada por sesión de trabajo: qué se hizo, qué falló y qué regla se añadió a `AGENTS.md`.
Todas las sesiones se hicieron con Claude Code como agente. El autor de cada commit indica quién del equipo
firma esa tarea (se rota entre los 5 integrantes).

## Sesión 1 · 2026-12-09 · AGENTS.md, plan.md y skills
- Se pasó la ficha de traspaso (Práctica 2) a `AGENTS.md`, apartado por apartado, y se añadieron las reglas de trabajo del agente.
- Se dividieron las 5 historias de usuario en 18 tareas pequeñas en `plan.md`, cada una con su criterio de aceptación.
- Se crearon 4 skills propias en `.claude/skills/` y se inició `SKILLS.md`.
- Decisiones que no estaban en la ficha (quedan escritas en `AGENTS.md`): los datos que cambian (avisos publicados, leídos, usuario elegido) se guardan en `localStorage`; hay una pantalla "entrar" para elegir usuario de ejemplo; estilo de archivos de Angular de 2016 (`avisos.service.ts`).
- **Se probó que el repositorio se publica con la cuenta correcta:** `git` global está configurado con otra cuenta; se usa configuración local del repo.

## Sesión 2 · 2026-12-09 · Preparación y datos (T1 a T5)
- T1: proyecto creado con `ng new`. Arranca bien; `ng test --no-watch` funciona sin quedarse en modo vigilancia.
- T2: modelos creados con `ng generate interface`. **Fallo del agente:** hizo el commit con un `tsc` fallido por separado (comprobación y commit en comandos distintos). Se verificó después y el código estaba bien, pero se añadió la **regla 13** a `AGENTS.md`. Además, `ng build` no comprueba archivos que nadie importa todavía.
- T3: fuentes descargadas a `public/fonts/` (sin CDN), variables de color y reglas base en `styles.css`. Se sustituyó la página de bienvenida de Angular por un encabezado provisional y se actualizó la prueba del componente raíz.
- T4: datos de ejemplo inventados (16 avisos, 6 módulos, 5 usuarios) y una prueba que comprueba que siguen el modelo. **Hueco detectado:** la ficha dice "sus módulos" pero no hay relación profesor–módulo; se aclaró en `AGENTS.md` (apartado 4) que puede publicar en cualquier módulo y solo edita/borra lo suyo.
- T5: `AvisosService` creado con `ng generate service`. El CLI pone la clase como `Avisos` (sin sufijo `Service`) aunque el archivo sea `avisos.service.ts`; se renombró a mano a `AvisosService`. Prueba con `HttpTestingController` siguiendo la skill `testing-angular`.

## Sesión 3 · 2026-12-09 · Lista de avisos y entrada (T6 a T8)
- T6: componentes `icono` y `tarjeta-aviso` creados con `ng generate`. El CLI da nombre de clase sin sufijo (`TarjetaAviso`, `Icono`) aunque los archivos lleven `.component`; se dejó así en componentes y páginas y se documentó en `AGENTS.md`. Fechas en español con `registerLocaleData` + `LOCALE_ID`.
- T7: página `lista-avisos` con rutas. **Fallo del agente en las pruebas:** la primera versión de `lista-avisos.component.spec.ts` fallaba (2 pruebas) porque `fixture.whenStable()` no espera a las promesas del servicio (`Promise.all`): la lista aparecía vacía. Solución: esperar un ciclo de eventos (`setTimeout 0`) antes de comprobar; se anotó en la skill `testing-angular`. Se mejoró también el formato de fecha ("sábado 12 de diciembre de 2026") al verlo en pantalla. Comprobación a 360 px con un iframe, porque la ventana del navegador de pruebas no se puede estrechar.
- T8: `sesion.service`, `sesion.guard`, página `entrar` y componente `cabecera` con `ng generate`. Todo funcionó a la primera en pruebas y navegador (28 pruebas). Al revisar en el navegador una consulta mía mezcló la clase `.usuario` de la cabecera con la de los botones de `entrar` (falso positivo, se acotó la consulta).

## Sesión 4 · 2026-12-09 · Filtros, urgentes y próximas fechas (T9 a T12)
- T9: componente `filtro-avisos` con `ng generate` (desplegable de módulo, botones de tipo con su color y `aria-pressed`, "Quitar filtros") y filtrado en `lista-avisos`. Salió a la primera; la skill `testing-angular` (esperar a las promesas) evitó repetir el fallo de T7 en las pruebas nuevas.
- T10: etiqueta roja "URGENTE" con icono (no solo color), sombra roja y pulso suave en `tarjeta-aviso`; el pulso se apaga con `prefers-reduced-motion` (regla global de `styles.css`).
- T11: leídos por usuario en `AvisosService` (`localStorage`), botón "Marcar como leído" solo para alumnado, tarjeta leída con otro aspecto y contador "Te quedan N avisos sin leer". Las 5 pruebas nuevas pasaron a la primera.
- T12: página `proximas-fechas` con `diasHasta()` (probada también entre meses y en la semana del cambio de hora). **Fallo del agente:** la prueba detectó que el texto salía pegado ("Faltan5días") porque Angular quita los espacios entre elementos hermanos; también lo habría leído así un lector de pantalla. Se reescribió como frase seguida y se anotó en la skill `accesibilidad-web`.

## Sesión 5 · 2026-12-09 · Publicar y editar avisos, diseño y cierre (T13 a T18)
- T13: página `publicar-aviso` (formulario con signals + `ngModel`), `profesor.guard` y enlace "Publicar aviso" solo para profesorado. La primera prueba de la cabecera para el alumnado era floja (usaba un usuario inexistente y solo comprobaba que no había menú); se reescribió con un alumno real para comprobar de verdad que no ve el enlace.
- T14: `editarAviso` y `borrarAviso` en el servicio; botones Editar y Borrar (con confirmación dentro de la tarjeta, sin `confirm()`) solo en los avisos propios del profesor; el formulario de publicar sirve también para editar en `/editar-aviso/:id`. **Fallo del agente (proceso):** el primer script que escribió el modo edición se rompió por un lío de comillas y no escribió nada; se detectó por el error de `node` y se reescribió el archivo entero con un `heredoc`. Sin consecuencias en el código.
- T15: diseño "tablón de avisos pop": cabecera con franjas, portada con título resaltado y cifras, formas de fondo, entrada escalonada de tarjetas y favicon SVG propio. La skill `diseno-avisoscentro` guió el uso de variables de color (sin hexadecimales sueltos en componentes; el favicon SVG es la única excepción porque no puede usar variables CSS). Al mirarlo en pantalla se vio el desplegable de módulo separado de su etiqueta y se arregló con `align-content: start`.
- T16: revisión de accesibilidad con la skill `accesibilidad-web`. Se calculó el contraste de 34 combinaciones de color (todas ≥ 4,5:1; la más justa 5,02:1). **Fallos del agente que se encontraron y arreglaron:** (1) el anillo de foco era naranja y solo daba 2,29:1 sobre el fondo claro (mínimo 3:1): ahora es azul noche (15:1) y naranja dentro de la cabecera oscura; (2) saltaba de `h1` a `h3` sin `h2`: se añadió un `h2` oculto y una prueba; (3) **la primera auditoría de desbordamiento dio un falso "todo bien"** porque comparaba con `innerWidth` (incluye la barra de scroll). Al mirar la captura a 360 px se vio el desplegable del filtro saliéndose de su tarjeta; se midió con `clientWidth`, se encontró la causa (rejilla con columna automática) y se arregló. Se añadió la **regla 14** a `AGENTS.md`.
- T17: `README.md` escrito (el generado por `ng new` se sustituyó). **Se probó de verdad** clonando el repo de GitHub en una carpeta limpia y siguiendo solo el README: `npm install`, `ng test --no-watch` (59), `ng build` y `ng serve` funcionan. `npm install` muestra avisos de scripts opcionales de `lmdb`/`msgpackr-extract` (cachés nativas); no son errores.
- T18: revisión final. Recorrido integral con datos limpios en el navegador, contrastado con el JSON: H1 (16 avisos, orden correcto), H2 (Javier publica un examen y sale el primero y en Próximas fechas), H3 (módulo 2 → 3 avisos; + Entrega → 1), H4 (8 fechas, la más cercana "Faltan 2 días") y H5 (3 urgentes; sin leer 16 → 15). 0 errores en consola. `SKILLS.md` completado con los efectos reales.

- Revisión final de la skill `diseno-avisoscentro`: un `grep` de hexadecimales en `src/app` encontró uno suelto en T8 (`#dce9f8`); el agente había escrito antes en `SKILLS.md` que no había ninguno, sin comprobarlo. Se corrigió el código y el texto.

## Resumen del desarrollo

- **Tareas:** 18 completadas de 18 planificadas, cada una con su criterio comprobado en `plan.md`.
- **Pruebas:** 59 pruebas en 14 archivos; `ng test --no-watch` y `ng build` pasan.
- **Reglas añadidas a `AGENTS.md` por fallos del agente:** regla 13 (T2: comprobar antes de commitear) y regla 14 (T16: medir desbordamiento con `clientWidth` y mirar una captura).
- **Otros fallos y cómo se resolvieron:** T7 (promesas en pruebas → skill `testing-angular`), T12 (texto sin espacios → skill `accesibilidad-web`), T16 (foco con poco contraste, saltos de encabezado, desbordamiento a 360 px).
- **Decisiones del agente no escritas en la ficha** (están en `AGENTS.md`): `localStorage` para los datos que cambian, pantalla "entrar", profesor puede publicar en cualquier módulo pero solo edita lo suyo, el formulario de publicar sirve también para editar, nombres de clase sin sufijo en componentes.

## Reparto de la presentación

Presentación: `Presentación AvisosCentro - Práctica 3.pptx` (12 diapositivas, 15 minutos). Cada integrante cuenta un bloque seguido, para que nadie tenga que saltar de una parte a otra. Los tiempos son aproximados y suman los 15 minutos.

| Quién | Diapositivas | Qué cuenta | Tiempo |
|---|---|---|---|
| Iván Bosch de Haro | 1, 2 y 3 | Portada, la necesidad (avisos por todas partes) y las 5 historias de usuario | 2 min |
| Antonio Cantón Sanz | 4, 5 y 6 | `AGENTS.md`: sus 12 apartados, las reglas del agente y las reglas 13 y 14 que añadimos | 3 min |
| Manuel Ruiz Salvador | 7, 8 y 9 | `plan.md`: las 18 tareas, los 6 pasos de trabajo con el agente, la tarea que salió bien (T8) y la que falló (T16) | 3 min |
| Fernando Delgado Alaminos | 10 y demo (H4 y H2) | Las 4 skills y su efecto real; en la demo, próximas fechas y publicar un aviso como Marta | 4 min |
| Pablo Enrique Rodríguez | Demo (H1, H3 y H5) y 12 | Maneja el ordenador: arranca la app, lista, filtro y urgentes/leídos; después cierra con las conclusiones | 3 min |

Orden de la demo (diapositiva 11): Pablo arranca con `ng serve` y enseña H1, H3 y H5; Fernando sigue con H4 y H2; Pablo vuelve para el cierre.

Antes de empezar: `localStorage.clear()` para volver a los datos de ejemplo. Todos deben saber señalar dónde está cada funcionalidad en el código por si el profesorado pregunta, aunque no la haya contado él o ella.

## Pendiente para el equipo

- [x] **Revisión por un compañero** de cada tarea (apartado 10 de `AGENTS.md`, punto 6): hecha. Todos deben poder explicar cualquier parte del código.
- [x] **Confirmar o cambiar** las decisiones de la lista anterior, sobre todo la de qué módulos puede usar un profesor: hecho, el equipo las confirma tal y como están en `AGENTS.md`.
- [x] **Presentación** de la Fase 4 hecha: `Presentación AvisosCentro - Práctica 3.pptx`, en la carpeta `parte_3` (12 diapositivas con notas del orador).
- [x] **Reparto de la presentación** hecho (apartado anterior): cada integrante cuenta una parte.
- [ ] **Grabación de respaldo de la demo** y ensayo de los 15 minutos con el reparto.
