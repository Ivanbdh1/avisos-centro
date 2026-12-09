import { DatePipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { Aviso, ETIQUETAS_TIPO } from '../../models/aviso';
import { Icono } from '../icono/icono.component';

// Tarjeta que muestra un aviso. Recibe los datos desde la página que la usa.
@Component({
  imports: [DatePipe, Icono],
  selector: 'app-tarjeta-aviso',
  styleUrl: './tarjeta-aviso.component.css',
  templateUrl: './tarjeta-aviso.component.html',
})
export class TarjetaAviso {
  readonly aviso = input.required<Aviso>();
  readonly nombreModulo = input('Todo el centro'); // los avisos "general" no tienen módulo
  readonly nombreAutor = input('');
  readonly leido = input(false); // el usuario ya lo ha marcado como leído
  readonly puedeMarcarLeido = input(false); // solo el alumnado ve el botón
  readonly alMarcarLeido = output<number>(); // avisa a la página con el id del aviso
  readonly puedeGestionar = input(false); // el profesor autor ve Editar y Borrar
  readonly alEditar = output<number>();
  readonly alBorrar = output<number>();

  // Para borrar hay que confirmarlo en la propia tarjeta
  protected readonly confirmandoBorrado = signal(false);

  // Texto del tipo ("Cambio de aula", "Examen"...)
  etiquetaTipo(): string {
    return ETIQUETAS_TIPO[this.aviso().tipo];
  }

  // Texto de la fecha del evento según el tipo
  etiquetaEvento(): string {
    return this.aviso().tipo === 'examen' ? 'Día del examen' : 'Fecha límite';
  }
}
