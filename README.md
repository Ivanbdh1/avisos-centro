# AvisosCentro

Aplicación web hecha con **Angular** que reúne en un solo sitio los avisos del instituto: cambios de aula u horario,
profesorado ausente, fechas de entrega y de exámenes. El profesor publica el aviso una vez y el alumno lo ve ordenado
por fecha, filtrado por módulo y con los urgentes destacados.

> Proyecto de 2º de DAW (Itinerario para la empleabilidad, Práctica 3: *Desarrollando el proyecto con IA*).
> Todos los datos de ejemplo (personas, módulos y avisos) son **inventados**.

**Equipo (Detectives de Necesidades):** Iván Bosch de Haro, Antonio Cantón Sanz, Manuel Ruiz Salvador,
Fernando Delgado Alaminos y Pablo Enrique Rodríguez.

---

## Qué necesitas instalado

| Herramienta | Versión con la que se ha hecho |
|---|---|
| [Node.js](https://nodejs.org) | 24.21.0 |
| npm | 11.19.0 (viene con Node.js) |
| Angular CLI | 22.1.8 |

Si no tienes Angular CLI: `npm install -g @angular/cli@22`. Puedes comprobarlo con `ng version`.

---

## Cómo instalarla y arrancarla

```bash
git clone https://github.com/Ivanbdh1/avisos-centro.git
cd avisos-centro
npm install      # solo la primera vez
ng serve         # arranca la aplicación
```

Abre el navegador en **http://localhost:4200**. Para parar el servidor, pulsa `Ctrl + C` en la terminal.

### Otros comandos

| Para qué | Comando |
|---|---|
| Ejecutar las pruebas (una vez, sin quedarse esperando) | `ng test --no-watch` |
| Compilar la aplicación (la salida va a `dist/`) | `ng build` |
| Crear un componente nuevo | `ng generate component components/nombre-del-componente` |

---

## Cómo usarla

No hay contraseñas. Al abrir la aplicación se elige un **usuario de ejemplo**:

| Usuario | Rol | Qué puede hacer |
|---|---|---|
| Lucía Navarro Gil, Hugo Ramírez Sanz, Carmen Ortiz Lara | Alumnado | Ver los avisos, filtrarlos, ver las próximas fechas y marcar avisos como leídos |
| Marta Soler Vidal, Javier Peña Ortega | Profesorado | Lo anterior (sin marcar leídos) y además publicar avisos, y editar o borrar **los suyos** |

Recorrido de las historias de usuario:

1. **H1 · Ver todos los avisos:** pantalla principal (`/`), ordenados del más reciente al más antiguo.
2. **H2 · Publicar un aviso:** entra como profesor y pulsa *Publicar aviso*.
3. **H3 · Filtrar:** en la pantalla principal, por módulo y por tipo.
4. **H4 · Próximas fechas:** menú *Próximas fechas* (entregas y exámenes con los días que quedan).
5. **H5 · Urgentes y leídos:** los avisos urgentes llevan la etiqueta **URGENTE**; el alumnado pulsa *Marcar como leído*.

### Dónde se guardan los datos

No hay servidor ni base de datos. Los avisos de ejemplo están en `public/datos/*.json`. Los cambios (avisos nuevos,
editados o borrados, avisos leídos y usuario elegido) se guardan en el **`localStorage` del navegador**, así que
solo se ven en ese navegador.

Para **volver a los datos de ejemplo** (por ejemplo antes de una demo), abre las herramientas del navegador (`F12`),
pestaña *Consola*, escribe `localStorage.clear()` y recarga la página.

> Las fechas de las entregas y exámenes de ejemplo van de diciembre de 2026 a enero de 2027. La pantalla
> *Próximas fechas* solo muestra las que todavía no han pasado.

---

## Cómo está organizado el código

| Carpeta | Qué contiene |
|---|---|
| `public/datos/` | Datos de ejemplo: `avisos.json`, `modulos.json`, `usuarios.json` |
| `public/fonts/` | Fuentes Inter y Bricolage Grotesque, alojadas en local |
| `src/app/components/` | `cabecera`, `tarjeta-aviso`, `filtro-avisos`, `icono` |
| `src/app/pages/` | `entrar`, `lista-avisos`, `publicar-aviso`, `proximas-fechas` |
| `src/app/services/` | `avisos.service`, `sesion.service` y las guardias de ruta |
| `src/app/models/` | `Aviso`, `Usuario`, `Modulo`, `AvisoLeido` |
| `src/styles.css` | Estilos globales (colores, tipografía, piezas reutilizables) |

---

## Cómo se ha trabajado (con IA)

El desarrollo lo ha hecho un agente de IA (Claude Code) dirigido por el equipo con estos ficheros:

| Fichero | Qué es |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Instrucciones permanentes para el agente: proyecto, tecnologías, normas, comandos y reglas |
| [`plan.md`](plan.md) | Las 18 tareas del proyecto, con su criterio de aceptación y lo que se comprobó en cada una |
| [`SKILLS.md`](SKILLS.md) | Skills usadas (en `.claude/skills/`) y su efecto real |
| [`DIARIO.md`](DIARIO.md) | Diario de desarrollo: qué se hizo, qué falló y qué reglas se añadieron |
