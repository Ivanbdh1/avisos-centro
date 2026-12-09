import { Component, input } from '@angular/core';

// Icono SVG propio. Se usa así: <app-icono nombre="reloj" />
// Los iconos son decorativos: si un botón no tiene texto, hay que ponerle aria-label.
@Component({
  imports: [],
  selector: 'app-icono',
  styleUrl: './icono.component.css',
  templateUrl: './icono.component.html',
})
export class Icono {
  // Nombre del icono (ver los @case de la plantilla)
  readonly nombre = input.required<string>();
  // Tamaño en píxeles
  readonly tamano = input(24);
}
