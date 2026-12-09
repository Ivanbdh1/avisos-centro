import { Component, input, model } from '@angular/core';
import { ETIQUETAS_TIPO, TIPOS_AVISO, TipoAviso } from '../../models/aviso';
import { Modulo } from '../../models/modulo';
import { Icono } from '../icono/icono.component';

// Filtros de la lista de avisos: por módulo (desplegable) y por tipo (botones de colores)
@Component({
  imports: [Icono],
  selector: 'app-filtro-avisos',
  styleUrl: './filtro-avisos.component.css',
  templateUrl: './filtro-avisos.component.html',
})
export class FiltroAvisos {
  readonly modulos = input<Modulo[]>([]);
  readonly total = input(0); // avisos que hay en total
  readonly mostrados = input(0); // avisos que pasan los filtros

  // "model" permite que la página padre lea y cambie estos valores: [(moduloElegido)]
  readonly moduloElegido = model<number | null>(null);
  readonly tipoElegido = model<TipoAviso | null>(null);

  protected readonly tipos = TIPOS_AVISO;
  protected readonly etiquetas = ETIQUETAS_TIPO;

  // El desplegable devuelve texto: "" es "Todos los módulos"
  elegirModulo(valor: string): void {
    this.moduloElegido.set(valor === '' ? null : Number(valor));
  }

  // Pulsar el tipo ya elegido lo quita
  elegirTipo(tipo: TipoAviso): void {
    this.tipoElegido.set(this.tipoElegido() === tipo ? null : tipo);
  }

  hayFiltros(): boolean {
    return this.moduloElegido() !== null || this.tipoElegido() !== null;
  }

  quitarFiltros(): void {
    this.moduloElegido.set(null);
    this.tipoElegido.set(null);
  }
}
