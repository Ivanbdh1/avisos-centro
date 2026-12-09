// Contraste WCAG entre dos colores hexadecimales
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const c = { azul: '#1D4E89', naranja: '#F28C28', fondo: '#F5F7FA', texto: '#1F2933', urgente: '#C0392B', noche: '#0B1F3A', blanco: '#FFFFFF' };
const tipos = {
  cambio_aula: ['#1D4E89', '#DCE9F8'], cambio_horario: ['#0F766E', '#D5F2EE'], ausencia: ['#6D3FA0', '#EBDDF7'],
  entrega: ['#B45309', '#FDE7CC'], examen: ['#A21F5C', '#F9D9E8'], general: ['#2E6B3E', '#DDF1E0'],
};
const filas = [];
const add = (uso, fg, bg, minimo = 4.5) => filas.push([uso, fg, bg, ratio(fg, bg), minimo]);

add('Texto sobre fondo de página', c.texto, c.fondo);
add('Texto sobre blanco (tarjeta leída, formularios)', c.texto, c.blanco);
add('Texto sobre naranja (botones, contador)', c.texto, c.naranja);
add('Enlaces azul sobre fondo', c.azul, c.fondo);
add('Títulos (azul noche) sobre fondo', c.noche, c.fondo);
add('Cabecera: blanco sobre azul noche', c.blanco, c.noche);
add('Etiqueta URGENTE / botón Borrar / errores: blanco sobre rojo', c.blanco, c.urgente);
add('Mensaje de error rojo sobre blanco', c.urgente, c.blanco);
add('Pegatina "sobretítulo": blanco sobre azul noche', c.blanco, c.noche);
add('Casilla Leído: verde general sobre blanco', tipos.general[0], c.blanco);
for (const [t, [fuerte, tinte]] of Object.entries(tipos)) {
  add(`${t}: texto sobre tinte (tarjeta/chip)`, c.texto, tinte);
  add(`${t}: título azul noche sobre tinte`, c.noche, tinte);
  add(`${t}: blanco sobre color fuerte (etiqueta, cuenta atrás, chip elegido)`, c.blanco, fuerte);
  add(`${t}: texto sobre blanco (caja de fecha)`, c.texto, c.blanco);
}
let fallos = 0;
for (const [uso, fg, bg, r, min] of filas) {
  const ok = r >= min; if (!ok) fallos++;
  console.log(`${ok ? 'OK ' : 'FALLA'} ${r.toFixed(2).padStart(5)}:1  ${uso}  (${fg} sobre ${bg})`);
}
console.log(`\n${filas.length} combinaciones, ${fallos} por debajo de 4,5:1`);
console.log('Foco (no texto, mínimo 3:1): naranja sobre fondo', ratio(c.naranja, c.fondo).toFixed(2), '| azul noche sobre fondo', ratio(c.noche, c.fondo).toFixed(2), '| naranja sobre azul noche', ratio(c.naranja, c.noche).toFixed(2));
