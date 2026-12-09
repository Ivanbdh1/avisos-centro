import { Component, inject, OnInit } from '@angular/core';
import { TarjetaAviso } from '../../components/tarjeta-aviso/tarjeta-aviso.component';
import { AvisosService } from '../../services/avisos.service';

// Pantalla principal: todos los avisos del centro, el más reciente primero (H1)
@Component({
  imports: [TarjetaAviso],
  selector: 'app-lista-avisos',
  styleUrl: './lista-avisos.component.css',
  templateUrl: './lista-avisos.component.html',
})
export class ListaAvisos implements OnInit {
  protected readonly avisosService = inject(AvisosService);

  // Al abrir la pantalla se cargan los datos
  ngOnInit(): void {
    this.avisosService.cargarDatos();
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
