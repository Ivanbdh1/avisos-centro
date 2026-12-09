---
name: diseno-avisoscentro
description: Sistema de diseño "tablón de avisos pop" de AvisosCentro. Úsala al crear o cambiar cualquier componente, página o estilo, para que toda la interfaz se vea coherente, llamativa y única.
---

# Diseño "tablón de avisos pop"

Objetivo: que se vea **atractiva, única y llame la atención**, sin sacrificar legibilidad. Los valores exactos están en `AGENTS.md` (apartado 6). Esta skill dice **cómo aplicarlos**.

## Cómo usar los colores
- Define todos los colores como variables CSS en `src/styles.css` (`--azul`, `--naranja`, `--noche`, `--tipo-examen`, `--tipo-examen-tinte`…). **Nunca** pongas un hexadecimal suelto en un componente.
- Cada tarjeta de aviso lleva el color de su tipo: borde izquierdo grueso y etiqueta en el color fuerte, fondo en el tinte.
- El naranja `#F28C28` solo va **de fondo** con texto `#1F2933` encima. Nunca texto naranja sobre blanco.

## Receta de "caja pop" (tarjetas, paneles, botones)
```css
.caja-pop {
  background: #fff;
  border: 2px solid var(--noche);
  border-radius: 16px;
  box-shadow: 6px 6px 0 var(--noche);
  transition: transform .15s, box-shadow .15s;
}
.caja-pop:hover, .caja-pop:focus-within {
  transform: translate(3px, 3px);
  box-shadow: 3px 3px 0 var(--noche);
}
@media (prefers-reduced-motion: reduce) { .caja-pop { transition: none; } }
```

## Reglas
- Títulos en Bricolage Grotesque, grandes y en negrita; texto en Inter.
- Etiquetas de tipo y urgentes con forma de "pegatina" (borde 2 px, ligeramente giradas ≤ 2°; sin giro si hay texto largo).
- Urgente = cinta roja `#C0392B` con **icono + texto URGENTE** (texto blanco, en negrita).
- Espacios generosos (múltiplos de 8 px). Nada de grises apagados en toda la pantalla: deben verse al menos 3 colores de tipo a la vez en la lista.
- Móvil primero (360 px): una columna; a partir de 1024 px, rejilla de 2 columnas.
- Toda animación va con `prefers-reduced-motion`.
- Iconos: solo el componente `icono` (SVG propio). Sin emojis ni librerías.

## Antes de dar por buena la interfaz
Abre la app en el navegador a 360 px y a 1280 px y mira: ¿se distingue de una plantilla genérica? ¿Se leen todos los textos?
