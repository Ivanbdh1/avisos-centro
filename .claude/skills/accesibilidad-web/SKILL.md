---
name: accesibilidad-web
description: Lista de comprobación de accesibilidad para AvisosCentro (contraste, etiquetas, teclado, tamaño de botones, urgente sin depender del color). Úsala al terminar cualquier tarea que toque la interfaz.
---

# Accesibilidad en AvisosCentro

## Lista de comprobación (marca cada punto antes de terminar la tarea)
1. **Contraste**: todo texto tiene contraste ≥ **4,5:1** con su fondo. Si añades una combinación de colores nueva, calcúlala (fórmula de abajo).
2. **Etiquetas**: cada `<input>`, `<select>` y `<textarea>` tiene un `<label for="...">` visible.
3. **Teclado**: se llega a todo con `Tab`, se activa con `Enter`/`Espacio` y el foco **se ve** (`:focus-visible` con contorno grueso).
4. **Tamaño**: botones y enlaces pulsables de al menos **44 px** de alto.
5. **No solo color**: lo urgente lleva texto "URGENTE" + icono; los tipos de aviso llevan nombre escrito además del color.
6. **Iconos**: los decorativos llevan `aria-hidden="true"`; los que son botones sin texto llevan `aria-label`.
7. **Estructura**: un solo `<h1>` por pantalla, `<main>`, `<nav>`, `<header>`; lista de avisos con `<ul>`/`<li>` o `<article>`.
8. **Errores de formulario**: el mensaje está junto al campo y se enlaza con `aria-describedby`; el campo inválido lleva `aria-invalid="true"`.
9. **Movimiento**: animaciones desactivadas con `prefers-reduced-motion`.

## Fórmula de contraste (WCAG)
Luminancia: `L = 0.2126·R + 0.7152·G + 0.0722·B`, con cada canal `c = c/255` y luego `c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4`.
Contraste: `(L_claro + 0.05) / (L_oscuro + 0.05)`. Debe salir ≥ 4,5.

## Cómo informar
Al terminar, escribe en la línea `Comprobado:` del plan qué puntos de la lista se verificaron y cómo (por ejemplo "contraste #1D4E89 sobre #fff = 8,6").

## Aprendido en el proyecto (T12)
- **Texto partido en varios elementos:** Angular elimina los espacios que hay *entre* elementos hermanos. `<span>Faltan</span><strong>5</strong><span>días</span>` se lee y se copia como "Faltan5días".
  Escribe las frases seguidas dentro de un mismo elemento: `Faltan <strong>5</strong> días`. Así también las lee bien un lector de pantalla.
- Comprueba estos casos con una prueba que mire `textContent` (normalizando espacios), no solo con la vista.

## Aprendido en el proyecto (T16)
- **Script de contraste:** `node .claude/skills/accesibilidad-web/contraste.js` calcula el contraste de todas las combinaciones de la paleta. Si añades un color, añade su fila al script y ejecútalo.
- **El foco también tiene mínimo 3:1** (no texto). Un anillo naranja sobre el fondo claro da 2,29:1 y no vale; en AvisosCentro es azul noche (y naranja solo sobre la cabecera oscura).
- **Encabezados sin saltos:** de `h1` se pasa a `h2` y de `h2` a `h3`. Si no hay un `h2` visible, pon uno con la clase `solo-lectores`.
- **Desbordamiento:** mide con `documentElement.clientWidth` (no `innerWidth`) y mira una captura a 360 px. Un `select` con textos largos dentro de una rejilla de una columna `auto` la ensancha: usa `grid-template-columns: minmax(0, 1fr)` y `min-width: 0`.
