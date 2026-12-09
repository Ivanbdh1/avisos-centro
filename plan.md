# Plan del proyecto: AvisosCentro

Reglas: una tarea cada vez, en orden. Se marca `- [x]` solo cuando se cumple el criterio de aceptación
y pasan `ng test --no-watch` y `ng build`. Debajo de cada tarea terminada se escribe `Comprobado:`.
Historias de usuario (H1–H5) en `AGENTS.md`, apartado 1.

## Fase 1. Preparación

- [x] T1. Crear el proyecto Angular con `ng new` y comprobar que arranca con `ng serve`.
  - Aceptación: `ng serve` compila y la página carga en http://localhost:4200; `ng build` y `ng test --no-watch` pasan.
  - Comprobado: `ng serve` sirve la página de inicio en http://localhost:4200 sin errores en la consola; `ng test --no-watch` (2 pruebas) y `ng build` pasan.
- [x] T2. Crear los modelos `Aviso`, `Usuario`, `Modulo` y `AvisoLeido` en `src/app/models/`.
  - Aceptación: existen 4 interfaces con los campos de `AGENTS.md` (apartado 4) y `ng build` compila.
  - Comprobado: existen `aviso.ts`, `usuario.ts`, `modulo.ts` y `aviso-leido.ts` con los campos del apartado 4; `tsc --strict` sobre los 4 archivos y `ng build` pasan; `ng test --no-watch` (2 pruebas) pasa.
- [x] T3. Crear los estilos globales (variables de color, fuentes en local y reglas base) en `src/styles.css`.
  - Aceptación: las fuentes están en `public/fonts/`, el texto usa Inter y los títulos Bricolage Grotesque sin pedir nada a internet, y `<html lang="es">`.
  - Comprobado: las fuentes están en `public/fonts/` (2 archivos woff2); en el navegador `document.fonts` carga Inter y Bricolage Grotesque, el texto usa Inter y el h1 Bricolage Grotesque, `<html lang="es">` y 0 peticiones a servidores externos; `ng test --no-watch` (2 pruebas) y `ng build` pasan.

## Fase 2. Datos

- [x] T4. Crear los datos de ejemplo `avisos.json`, `modulos.json` y `usuarios.json` en `public/datos/`.
  - Aceptación: son JSON válidos; hay 6 módulos, 2 profesores, 3 alumnos y al menos 14 avisos que incluyen los 6 tipos y 3 urgentes; solo hay `fechaEvento` en `entrega` y `examen`.
  - Comprobado: `node` valida los 3 JSON: 6 módulos, 2 profesores, 3 alumnos, 16 avisos con los 6 tipos y 3 urgentes, `fechaEvento` solo en entrega y examen; la prueba `datos-ejemplo.spec.ts` (5 pruebas) comprueba lo mismo; `ng test --no-watch` (7 pruebas) y `ng build` pasan.
- [x] T5. Crear `avisos.service` que lee los JSON con `HttpClient` y guarda los cambios en `localStorage`.
  - Aceptación: una prueba comprueba que, con 3 avisos de prueba, el servicio devuelve 3 ordenados del más reciente al más antiguo; otra, que publicar un aviso lo añade y sobrevive a recargar.
  - Comprobado: `avisos.service.spec.ts`: con 3 avisos de prueba el servicio los devuelve ordenados Reciente, Medio, Antiguo; publicar añade un 4.º con id 4 y fecha de hoy; tras "recargar" (servicio nuevo) el aviso sigue ahí y no se vuelve a pedir `avisos.json`; en el navegador `fetch('datos/*.json')` responde 200 (16 avisos, 6 módulos, 5 usuarios); `ng test --no-watch` (10 pruebas) y `ng build` pasan.

## Fase 3. Funcionalidades

- [x] T6. (H1) Crear el componente `tarjeta-aviso` y el componente `icono`.
  - Aceptación: con un aviso de prueba, la tarjeta muestra título, descripción, módulo, fecha y el icono de su tipo.
  - Comprobado: `tarjeta-aviso.component.spec.ts`: con un aviso de prueba la tarjeta muestra título, descripción, módulo, autor, fecha de publicación ("8 dic 2026"), el icono SVG de su tipo y su color (`--color-tipo`); la fecha del evento solo sale en entregas y exámenes; `icono.component.spec.ts` comprueba que los 6 tipos dibujan un SVG decorativo; `ng test --no-watch` (15 pruebas) y `ng build` pasan. Se verá en pantalla en T7.
- [x] T7. (H1) Crear la página `lista-avisos` con rutas y mostrar todos los avisos ordenados por fecha.
  - Aceptación: en http://localhost:4200 se ven los avisos del JSON, el más reciente primero.
  - Comprobado: en el navegador (`ng serve`) http://localhost:4200 muestra los 16 avisos con el más reciente primero ("Ejercicios de eventos de JavaScript", 9 dic); a 360 px no hay desbordamiento (scrollWidth 339 < 354); 0 errores en consola; `lista-avisos.component.spec.ts` (orden Reciente, Medio, Antiguo y mensaje de error); `ng test --no-watch` (18 pruebas) y `ng build` pasan.
- [x] T8. Crear `sesion.service`, la página `entrar` y el componente `cabecera` para elegir usuario de ejemplo.
  - Aceptación: sin usuario elegido se redirige a `/entrar`; al elegir "alumno/a" o "profesor/a" se va a la lista y la cabecera muestra el nombre y el rol; "Salir" vuelve a `/entrar`.
  - Comprobado: en el navegador sin usuario `/` redirige a `/entrar` (5 usuarios de ejemplo); al elegir a Marta Soler (profesor) va a la lista y la cabecera muestra "Marta Soler Vidal · Profesor/a"; tras recargar sigue dentro (idUsuario=1 en localStorage); "Salir" vuelve a `/entrar`, borra el usuario y la cabecera solo muestra el logotipo; 0 errores en consola; pruebas de sesion.service, sesion.guard, entrar y cabecera; `ng test --no-watch` (28 pruebas) y `ng build` pasan.
- [x] T9. (H3) Crear el componente `filtro-avisos` y filtrar la lista por módulo y por tipo.
  - Aceptación: con los datos de ejemplo, filtrar por un módulo muestra solo sus avisos; combinarlo con un tipo reduce más la lista; "Quitar filtros" los muestra todos.
  - Comprobado: en el navegador, entrando como alumna: sin filtros 16 de 16 avisos; módulo "Desarrollo web en entorno cliente" → 3 (coincide con el JSON); + tipo Examen → 1 ("Examen de JavaScript y DOM"); "Quitar filtros" → 16; contador "Mostrando N de 16 avisos"; 0 errores en consola; pruebas de filtro-avisos (3) y de la lista con filtros (2); `ng test --no-watch` (33 pruebas) y `ng build` pasan.
- [x] T10. (H5) Destacar los avisos urgentes con etiqueta "URGENTE" e icono.
  - Aceptación: los 3 avisos urgentes de los datos muestran el texto "URGENTE" con icono (no solo color) y los demás no.
  - Comprobado: en el navegador hay exactamente 3 etiquetas "URGENTE" con icono SVG ("Mañana no hay clase de DWES", "Hoy DWEC en el Aula 2.04", "Entrega del prototipo en Figma") y las otras 13 tarjetas no la tienen; prueba en tarjeta-aviso.component.spec.ts; `ng test --no-watch` (34 pruebas) y `ng build` pasan.
- [x] T11. (H5) Marcar avisos como leídos y mostrar cuántos quedan sin leer.
  - Aceptación: al pulsar "Marcar como leído" la tarjeta cambia de aspecto, el contador baja en 1 y sigue así tras recargar; cada alumno tiene sus propios leídos.
  - Comprobado: en el navegador como Lucía (alumna): contador "Te quedan 16 avisos sin leer" → al pulsar "Marcar como leído" baja a 15, la tarjeta pasa a fondo blanco con "Leído" y el botón desaparece; tras recargar sigue en 15 (localStorage `avisoscentro.leidos`); como Hugo (otro alumno) siguen 16 sin leer; el profesorado no ve botones ni contador (prueba); 0 errores en consola; `ng test --no-watch` (39 pruebas) y `ng build` pasan.
- [x] T12. (H4) Crear la página `proximas-fechas` con entregas y exámenes futuros y los días que quedan.
  - Aceptación: solo salen avisos `entrega` y `examen` con fecha de hoy o posterior, ordenados por fecha, con texto "Faltan N días", "Mañana" u "Hoy".
  - Comprobado: en el navegador `/proximas-fechas` muestra las 8 entregas y exámenes del JSON de hoy en adelante, ordenados (Faltan 2, 3, 7, 9, 12, 14, 34 y 36 días); las de 2 días o menos en rojo; las pasadas y los avisos que no son entrega/examen no salen (prueba con fechas relativas a hoy: Hoy, Mañana, Faltan 5 días); enlace "Próximas fechas" en la cabecera; 0 errores en consola; `ng test --no-watch` (43 pruebas) y `ng build` pasan.
- [x] T13. (H2) Crear la página `publicar-aviso` con formulario para que el profesor publique un aviso.
  - Aceptación: con rol profesor se publica un aviso con título, descripción, tipo y módulo (y fecha si es entrega o examen) y aparece el primero en la lista; con rol alumno la página no está disponible; los campos vacíos muestran error.
  - Comprobado: en el navegador como Hugo (alumno) `/publicar-aviso` redirige a la lista y no hay enlace; como Marta (profesora) el formulario vacío da 3 errores junto a cada campo (título, descripción, tipo) con resumen "hay 3 campos con errores"; al elegir un tipo sale el módulo y la fecha solo en entrega/examen; publicado "Aviso de prueba: laboratorio 3" (cambio de aula, urgente, módulo DWES) aparece el primero con su autora (17 avisos); 0 errores en consola; pruebas del formulario, de profesor.guard y de la cabecera; `ng test --no-watch` (51 pruebas) y `ng build` pasan.
- [x] T14. (H2) Permitir al profesor editar y borrar sus propios avisos.
  - Aceptación: el profesor ve "Editar" y "Borrar" solo en sus avisos; editar cambia el aviso en la lista; borrar lo quita; el alumno no ve esos botones.
  - Comprobado: en el navegador como Marta (profesora): Editar/Borrar solo en sus 10 avisos (9 del JSON + el de prueba) y en ninguno de Javier; Editar abre `/editar-aviso/17` con el formulario relleno y "Guardar cambios", el cambio aparece en la lista sin duplicar (17); Borrar pide confirmación, Cancelar no borra y "Sí, borrar" lo quita (17→16, también de localStorage); como Lucía (alumna) no hay botones y `/editar-aviso/1` la devuelve a la lista; 0 errores en consola; `ng test --no-watch` (57 pruebas) y `ng build` pasan.

## Fase 4. Diseño

- [x] T15. Aplicar el diseño "tablón de avisos pop": cabecera llamativa, tarjetas por colores, animaciones suaves.
  - Aceptación: se cumplen los patrones de `AGENTS.md` (apartado 6): colores por tipo, sombras duras, cabecera azul noche, `prefers-reduced-motion` respetado.
  - Comprobado: en el navegador (1568 px): cabecera azul noche con franjas y borde naranja, portada "Avisos del centro" con la palabra resaltada y pegatinas "16 avisos" / "3 urgentes", tarjetas con el color de su tipo, sombras duras, formas de fondo, entrada escalonada; mismas portadas en `/proximas-fechas` y `/entrar`; `favicon.svg` servido (200 image/svg+xml); la regla `prefers-reduced-motion` anula animaciones y transiciones; fuentes Inter y Bricolage Grotesque; 0 errores en consola; `ng test --no-watch` (58 pruebas) y `ng build` pasan.
- [x] T16. Revisar accesibilidad y adaptación a móvil (360 px), tablet y ordenador.
  - Aceptación: sin desbordes horizontales a 360 px; contraste ≥ 4,5:1 en todas las combinaciones de color de texto; botones ≥ 44 px; se puede recorrer todo con el teclado.
  - Comprobado: contraste de 34 combinaciones de color de texto calculado con `contraste.js`: todas ≥ 4,5:1 (mínimo 5,02:1, blanco sobre el naranja de "Entrega"); foco azul noche 15,4:1 (antes naranja 2,29:1); en el navegador, 5 pantallas (/, /proximas-fechas, /entrar, /publicar-aviso, /editar-aviso/1) a 320, 360, 768 y 1280 px sin desbordamiento horizontal (scrollWidth = clientWidth), 0 botones/enlaces/campos por debajo de 44 px, todos los campos con label, todos los iconos con aria-hidden, un solo h1 y encabezados sin saltos; recorrido con Tab con el foco visible; 0 errores en consola; `ng test --no-watch` (59 pruebas) y `ng build` pasan.

## Fase 5. Cierre

- [x] T17. Escribir el `README.md` con cómo instalar y arrancar la aplicación.
  - Aceptación: siguiendo solo el README desde una carpeta limpia (`npm install` y `ng serve`) la aplicación arranca.
  - Comprobado: clon limpio desde GitHub (`gh repo clone`) siguiendo solo el README: `npm install` termina (solo avisos de scripts opcionales), `ng test --no-watch` 59 pruebas, `ng build` sin errores y `ng serve` (puerto 4300) responde 200 en la página, `datos/avisos.json` y las fuentes; en el navegador, como primera visita, empieza en `/entrar`, al elegir a Lucía salen 16 avisos y 0 errores en consola.
- [x] T18. Revisión final: completar `SKILLS.md` y `DIARIO.md` y comprobarlo todo.
  - Aceptación: `ng test --no-watch` y `ng build` pasan, el recorrido completo de H1–H5 funciona sin errores en consola y `SKILLS.md` indica el efecto real de cada skill.
  - Comprobado: recorrido integral en el navegador con datos limpios, contrastado con el JSON: H1 16 avisos en orden correcto; H2 un profesor publica un examen y sale el primero y en Próximas fechas; H3 módulo 2 → 3 avisos y + Entrega → 1; H4 8 fechas (la primera "Faltan 2 días"); H5 3 urgentes y sin leer 16 → 15; 0 errores en consola; `SKILLS.md` y `DIARIO.md` completados con datos reales; 18 de 18 tareas marcadas; `ng test --no-watch` (59 pruebas) y `ng build` pasan.
