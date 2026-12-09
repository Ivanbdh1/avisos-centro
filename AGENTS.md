# AGENTS.md · AvisosCentro

Instrucciones permanentes para el agente de IA. Léelas **enteras** al empezar cada sesión.
Si algo no está aquí ni en `plan.md`, **no lo inventes: pregunta**.

---

## 1. Descripción del proyecto y usuarios

**AvisosCentro** es una aplicación web, hecha con Angular, que reúne en un solo sitio los avisos del instituto:
cambios de aula u horario, profesorado ausente, fechas de entrega y de exámenes.

**Problema que resuelve:** hoy los avisos llegan por varios canales (grupos de WhatsApp, plataforma del centro,
tablón y comentarios en clase) y a veces llegan tarde o no llegan a todos. El profesor publica el aviso **una vez**
y el alumno lo ve ordenado por fecha, filtrado por módulo y con los urgentes destacados.

| Usuario | Qué necesita hacer | Dispositivo habitual |
|---|---|---|
| Alumno/a | Ver los avisos en una sola pantalla, filtrarlos por módulo y tipo, ver próximas entregas y marcar avisos como leídos | Móvil (sobre todo) y ordenador del aula |
| Profesor/a | Publicar, editar y borrar avisos **de sus módulos** | Ordenador y móvil |
| Jefatura de estudios | **Pendiente de decidir. NO implementar en la primera versión.** | Ordenador |

**Historias de usuario principales** (de más a menos importante; el `plan.md` las referencia como H1…H5):

1. **H1** · Como alumno, quiero ver todos los avisos del centro en una sola pantalla, ordenados por fecha, para no tener que revisar el WhatsApp, la plataforma y el tablón.
2. **H2** · Como profesor, quiero publicar un aviso (cambio de aula u horario, ausencia, entrega o examen) para que todo el alumnado afectado se entere a la vez.
3. **H3** · Como alumno, quiero filtrar los avisos por módulo y por tipo para ver solo los que me afectan.
4. **H4** · Como alumno, quiero ver una lista con las próximas entregas y exámenes, con los días que quedan, para no saltarme ninguna fecha.
5. **H5** · Como alumno, quiero distinguir los avisos urgentes y marcar como leídos los que ya he visto para saber qué me queda por revisar.

---

## 2. Fuera de alcance (NO hacer en esta versión)

- Aplicación móvil nativa: solo web adaptada al móvil.
- Notificaciones push, envío de avisos por WhatsApp o por correo.
- Conexión con la plataforma del centro o con cualquier sistema real del instituto.
- Chat, comentarios o mensajes privados entre usuarios.
- Inicio de sesión con contraseñas. El usuario **se elige al entrar** (pantalla "entrar") entre usuarios de ejemplo; no hay contraseñas.
- Otras necesidades menos priorizadas: citas y pedidos de comercios, agenda personal de tareas.
- Rol de Jefatura de estudios (pendiente de decidir).
- Backend y base de datos (pendiente de decidir): **no crear ninguno**.

---

## 3. Tecnologías y versiones

| Parte | Tecnología | Versión |
|---|---|---|
| Frontend | Angular (standalone, sin NgModules) | Angular CLI **22.1.8** |
| Lenguajes | TypeScript, HTML5, CSS3 (CSS normal, **sin** SCSS ni Tailwind) | el TypeScript que trae Angular 22 |
| Datos | JSON local en `public/datos/` leído con `HttpClient` desde un servicio | — |
| Datos que cambian | `localStorage` del navegador (avisos publicados/editados/borrados, avisos leídos, usuario elegido) | — |
| Pruebas | Vitest (el que trae `ng new`), ejecutado con `ng test` | el de Angular 22 |
| Herramientas | Git, Node.js, npm, Visual Studio Code | Node **24.21.0**, npm **11.19.0** |
| Fuentes | Bricolage Grotesque (títulos) e Inter (texto), **alojadas en `public/fonts/`** | — |

Estilo de archivos de Angular: el de 2016 (`tarjeta-aviso.component.ts`, `avisos.service.ts`).

---

## 4. Modelo de datos

Los nombres de campos son **exactamente estos** (en español, camelCase, sin tildes).

- **Aviso**: `id` (número), `titulo` (texto), `descripcion` (texto),
  `tipo` (`'cambio_aula' | 'cambio_horario' | 'ausencia' | 'entrega' | 'examen' | 'general'`),
  `idModulo` (número, o `null` si el aviso es `general`), `idAutor` (número),
  `fechaPublicacion` (texto `AAAA-MM-DD`), `fechaEvento` (texto `AAAA-MM-DD`, **solo** en `entrega` y `examen`),
  `urgente` (`true` / `false`).
- **Usuario**: `id` (número), `nombre` (texto), `rol` (`'alumno' | 'profesor'`), `curso` (texto, ej. `"2º DAW"`).
- **Modulo**: `id` (número), `nombre` (texto, ej. `"Desarrollo web en entorno cliente"`), `curso` (texto).
- **AvisoLeido**: `idUsuario` (número), `idAviso` (número), `fechaLectura` (texto `AAAA-MM-DD`).
  Sirve para saber qué avisos ha marcado como leídos cada alumno.

**Profesor y módulos (decisión pendiente de confirmar por el equipo):** el modelo no relaciona profesores con módulos, así que en esta versión un profesor puede publicar avisos en **cualquier** módulo, pero solo puede **editar y borrar los que ha publicado él** (`idAutor` = su `id`).

Las fechas se guardan como texto `AAAA-MM-DD`. Los días que quedan hasta `fechaEvento` se calculan comparando con la fecha de hoy.

---

## 5. Estructura de carpetas

| Carpeta | Qué contiene |
|---|---|
| `public/` | Imágenes y favicon. |
| `public/datos/` | Datos de ejemplo: `avisos.json`, `modulos.json`, `usuarios.json`. Todos **inventados**. |
| `public/fonts/` | Fuentes (`.woff2`) alojadas en local. |
| `src/app/components/` | Componentes reutilizables: `cabecera`, `tarjeta-aviso`, `filtro-avisos` e `icono` (iconos SVG). |
| `src/app/pages/` | Una carpeta por pantalla: `entrar`, `lista-avisos`, `publicar-aviso` (también sirve para editar), `proximas-fechas`. |
| `src/app/services/` | Servicios con la lógica de datos: `avisos.service`, `sesion.service`. |
| `src/app/models/` | Interfaces de TypeScript: `Aviso`, `Usuario`, `Modulo`, `AvisoLeido`. |
| `src/styles.css` | Estilos globales: variables de color, tipografía y reglas comunes. |
| `.claude/skills/` | Skills del agente (ver apartado 12). |

Documentación en la raíz: `AGENTS.md`, `plan.md`, `SKILLS.md`, `README.md`, `DIARIO.md`.

---

## 6. Diseño visual

**Concepto: "tablón de avisos pop".** La interfaz debe ser **atractiva, única y llamar la atención**, pero seguir siendo legible.
Estilo neobrutalista y colorido: bordes gruesos, sombras duras sin desenfoque, tipografía grande y cada tipo de aviso
con su color. **Prohibido** el aspecto genérico de "plantilla" (tarjetas grises con sombra suave, todo en azul plano).

**Colores base** (de la ficha):

| Uso | Color |
|---|---|
| Azul principal | `#1D4E89` |
| Naranja de apoyo (solo como **fondo**, con texto oscuro encima) | `#F28C28` |
| Fondo de página | `#F5F7FA` |
| Texto | `#1F2933` |
| Rojo de aviso urgente | `#C0392B` |
| Azul noche (cabecera, bordes y sombras duras) | `#0B1F3A` |

**Un color por tipo de aviso** (color fuerte para borde, icono y etiqueta; tinte claro para el fondo de la tarjeta):

| Tipo | Fuerte | Tinte |
|---|---|---|
| `cambio_aula` | `#1D4E89` | `#DCE9F8` |
| `cambio_horario` | `#0F766E` | `#D5F2EE` |
| `ausencia` | `#6D3FA0` | `#EBDDF7` |
| `entrega` | `#B45309` | `#FDE7CC` |
| `examen` | `#A21F5C` | `#F9D9E8` |
| `general` | `#2E6B3E` | `#DDF1E0` |

**Patrones obligatorios:**

- Tipografía: títulos en **Bricolage Grotesque** (grandes y en negrita), texto en **Inter** (16 px de base). Alternativa: Arial.
- Tarjetas y paneles: borde de 2 px `#0B1F3A`, radio de 16 px y sombra dura `6px 6px 0 #0B1F3A`. Al pasar el ratón o con el foco se desplazan (`translate`) y la sombra se encoge.
- Botones: mínimo **44 px** de alto, fondo naranja `#F28C28` con texto `#1F2933`, mismo borde y sombra dura que las tarjetas.
- Cabecera con fondo azul noche y un detalle visual llamativo (forma o degradado en azul y naranja).
- Iconos: **SVG** propios (componente `icono`). No usar emojis ni librerías de iconos.
- Aviso urgente: cinta o etiqueta roja con icono y el texto **"URGENTE"** (nunca solo el color rojo). Puede tener una animación suave de pulso.
- Las animaciones deben desactivarse con `@media (prefers-reduced-motion: reduce)`.
- **Móvil primero**: se prueba a **360 px** de ancho y se adapta después a tablet (≥ 640 px) y ordenador (≥ 1024 px).

**Accesibilidad (obligatoria):** contraste mínimo **4,5:1** en los textos; botones de al menos 44 px de alto;
se puede usar todo con teclado y el foco siempre se ve; todos los campos de formulario llevan `<label>`;
`<html lang="es">`.

---

## 7. Normas de código y commits

**Código**

- Nombres de variables, funciones y clases **en español, sin tildes ni ñ** (ej. `listaAvisos`, `fechaEvento`). Comentarios **en español**.
- Variables y funciones en `camelCase`; clases e interfaces en `PascalCase` (`Aviso`, `ListaAvisos`).
- Archivos y carpetas en minúsculas con guiones (`lista-avisos`).
- Nombres de clase: los componentes y páginas se quedan como los crea el CLI, **sin sufijo** (`TarjetaAviso` en `tarjeta-aviso.component.ts`); los servicios **con** sufijo `Service` (`AvisosService` en `avisos.service.ts`: renombra la clase que genera el CLI).
- Componentes, servicios y páginas se crean **siempre con `ng generate`**, nunca a mano.
- Código sencillo, al nivel de un alumno de 2º de DAW: sin patrones avanzados (NgRx, RxJS complejo, genéricos raros). Comentarios breves que expliquen qué hace cada parte.
- Plantillas con la sintaxis moderna de Angular (`@if`, `@for`) y estado con `signal`.

**Commits**

- En español, con prefijo y en presente: `feat: añade formulario de publicar aviso`, `fix: corrige el filtro por módulo`, `docs: actualiza la ficha del proyecto`, `test:`, `style:`, `chore:`.
- **Un commit por tarea** del `plan.md`. En ese mismo commit va la casilla marcada en `plan.md`.
- Una rama por funcionalidad (`feature/lista-avisos`); se une a `main` **solo cuando `ng build` y `ng test` pasan**.
- Formato detallado: skill `commits-equipo`.

---

## 8. Comandos

| Acción | Comando |
|---|---|
| Instalar dependencias (la primera vez) | `npm install` |
| Crear componentes | `ng generate component components/tarjeta-aviso` |
| Crear servicios | `ng generate service services/avisos` |
| Arrancar la aplicación | `ng serve` → http://localhost:4200 |
| Compilar | `ng build` |
| Ejecutar las pruebas (una vez, sin quedarse en modo vigilancia) | `ng test --no-watch` |

---

## 9. Prohibido

- Escribir contraseñas, claves o datos privados en el código o en el repositorio.
- Usar datos reales de alumnos o profesores. Los nombres y avisos de ejemplo son **inventados**.
- Instalar librerías con `npm install <paquete>` sin permiso del equipo.
- Subir `node_modules` o `dist` al repositorio (van en `.gitignore`).
- Subir a `main` código que no compile (`ng build` debe pasar sin errores).
- Cambiar `angular.json` o `tsconfig*.json` sin avisar al equipo.
- Cargar fuentes, scripts o imágenes desde servidores externos (CDN): todo va en local.

---

## 10. Definición de terminado

Una tarea está terminada solo si **todo** esto es cierto:

1. Funciona en móvil (360 px) y en ordenador, comprobado en el navegador con `ng serve` y **sin errores en la consola**.
2. `ng build` termina sin errores.
3. Tiene al menos una prueba y no rompe nada anterior (`ng test --no-watch` pasa).
4. Cumple las normas de diseño (apartado 6) y de código (apartado 7), con comentarios en español.
5. Cumple el criterio de aceptación de la tarea en `plan.md`.
6. Está subida al repositorio con un commit claro y revisada por un compañero.

---

## 11. Reglas de trabajo del agente

1. Lee `plan.md` y trabaja **solo en la primera tarea sin marcar**. Una tarea cada vez.
2. **Antes de programar**, explica en 2–3 frases qué vas a hacer y qué ficheros vas a tocar.
3. Al acabar, **comprueba que funciona**: arranca la aplicación (`ng serve`), ejecuta las pruebas y verifica el criterio de aceptación de la tarea.
4. Comprueba que no has roto nada anterior: ejecuta **todas** las pruebas con `ng test --no-watch` y compila con `ng build`. Si alguno falla, la tarea no está terminada.
5. **Solo si todo pasa**, marca la tarea como `- [x]` en `plan.md` y añade debajo una línea `Comprobado: …` con lo que has comprobado.
6. Haz **un commit por tarea** siguiendo el apartado 7.
7. Si algo falla y no lo resuelves en **3 intentos**, **para**, no marques la tarea y explica el problema.
8. Si algo no está en `AGENTS.md` ni en `plan.md`, **pregunta** antes de decidirlo.
9. **No instales dependencias ni cambies tecnologías** sin permiso.
10. Antes de cada tarea, mira en el apartado 12 qué skill corresponde y léela.
11. Al terminar cada sesión, añade una entrada en `DIARIO.md` (qué se hizo, qué falló, qué regla se añadió).
12. Cuando el agente se equivoque por algo que no estaba claro aquí, el equipo añade una regla nueva a este fichero y la anota en `DIARIO.md`.

---

## 12. Skills (en `.claude/skills/`)

| Cuándo | Skill |
|---|---|
| Al escribir o cambiar cualquier prueba, y siempre tras crear un componente o servicio | `testing-angular` |
| Antes de **cada commit** | `commits-equipo` |
| Al crear o cambiar cualquier componente, página o estilo | `diseno-avisoscentro` |
| Al terminar cualquier tarea que toque la interfaz (formularios, colores, botones, foco) | `accesibilidad-web` |

Documentación de las skills usadas y su efecto: `SKILLS.md`.

---

## Reglas añadidas tras fallos del agente

_Cada regla: qué falló, qué regla se añadió y en qué tarea._

- **Regla 13 (T2).** En T2 el agente hizo el commit aunque el comprobador de tipos (`tsc`) había dado error, porque los comandos de comprobación y de commit iban en líneas separadas. **Regla:** encadena siempre las comprobaciones con `&&` (`ng test --no-watch && ng build && git commit …`) y no hagas commit si alguna falla. Además, `ng build` solo compila lo que se importa: un archivo nuevo que aún no usa nadie hay que comprobarlo aparte (`npx tsc --noEmit --strict --ignoreConfig <archivos>`).
- **Regla 14 (T16).** Al comprobar si algo se sale de la pantalla, el agente comparó con `window.innerWidth` (incluye la barra de scroll) y dio por bueno un diseño que a 360 px tenía barra de desplazamiento horizontal. **Regla:** mide siempre con `document.documentElement.clientWidth` y, además, **mira una captura** a 360 px; los números solos no bastan. Para el contraste usa el script de la skill `accesibilidad-web` (`node .claude/skills/accesibilidad-web/contraste.js`).
