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
