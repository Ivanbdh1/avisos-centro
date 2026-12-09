import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FiltroAvisos } from '../../components/filtro-avisos/filtro-avisos.component';
import { TarjetaAviso } from '../../components/tarjeta-aviso/tarjeta-aviso.component';
import { TipoAviso } from '../../models/aviso';
import { AvisosService } from '../../services/avisos.service';

// Pantalla principal: todos los avisos del centro, el más reciente primero (H1)
@Component({
  imports: [TarjetaAviso, FiltroAvisos],
  selector: 'app-lista-avisos',
  styleUrl: './lista-avisos.component.css',
  templateUrl: './lista-avisos.component.html',
})
export class ListaAvisos implements OnInit {
  protected readonly avisosService = inject(AvisosService);

  // Filtros elegidos (null = sin filtrar)
  protected readonly moduloElegido = signal<number | null>(null);
  protected readonly tipoElegido = signal<TipoAviso | null>(null);

  // Avisos que cumplen los dos filtros, en el mismo orden (más reciente primero)
  protected readonly avisosFiltrados = computed(() =>
    this.avisosService.avisosOrdenados().filter((aviso) => {
      const moduloCorrecto = this.moduloElegido() === null || aviso.idModulo === this.moduloElegido();
      const tipoCorrecto = this.tipoElegido() === null || aviso.tipo === this.tipoElegido();
      return moduloCorrecto && tipoCorrecto;
    }),
  );

  // Al abrir la pantalla se cargan los datos
  ngOnInit(): void {
    this.avisosService.cargarDatos();
  }

  // Deja la lista sin filtros
  quitarFiltros(): void {
    this.moduloElegido.set(null);
    this.tipoElegido.set(null);
  }

  // Nombre del módulo de un aviso (los "general" no tienen módulo)
  nombreModulo(idModulo: number | null): string {
    const modulo = this.avisosService.modulos().find((m) => m.id === idModulo);
    return modulo ? modulo.nombre : 'Todo el centro';
  }

  // Nombre del profesor que publicó el aviso
  nombreAutor(idAutor: number): string {
    const autor = this.avisosService.usuarios().find((u) => u.id === idAutor);
    return autor ? autor.nombre : '';
  }
}
