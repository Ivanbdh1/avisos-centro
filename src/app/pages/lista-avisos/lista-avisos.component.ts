import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FiltroAvisos } from '../../components/filtro-avisos/filtro-avisos.component';
import { TarjetaAviso } from '../../components/tarjeta-aviso/tarjeta-aviso.component';
import { Aviso, TipoAviso } from '../../models/aviso';
import { AvisosService } from '../../services/avisos.service';
import { SesionService } from '../../services/sesion.service';

// Pantalla principal: todos los avisos del centro, el más reciente primero (H1)
@Component({
  imports: [TarjetaAviso, FiltroAvisos],
  selector: 'app-lista-avisos',
  styleUrl: './lista-avisos.component.css',
  templateUrl: './lista-avisos.component.html',
})
export class ListaAvisos implements OnInit {
  protected readonly avisosService = inject(AvisosService);
  protected readonly sesion = inject(SesionService);
  private router = inject(Router);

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

  // Cuántos avisos urgentes hay
  protected readonly urgentes = computed(() => this.avisosService.avisos().filter((a) => a.urgente).length);

  // Cuántos avisos (de todos) le quedan por leer al usuario actual
  protected readonly sinLeer = computed(() => {
    const usuario = this.sesion.usuario();
    if (!usuario) {
      return 0;
    }
    return this.avisosService.avisos().filter((a) => !this.avisosService.estaLeido(usuario.id, a.id)).length;
  });

  // Al abrir la pantalla se cargan los datos
  ngOnInit(): void {
    this.avisosService.cargarDatos();
  }

  // ¿El usuario actual ha leído este aviso?
  estaLeido(idAviso: number): boolean {
    const usuario = this.sesion.usuario();
    return usuario ? this.avisosService.estaLeido(usuario.id, idAviso) : false;
  }

  // El alumno pulsa "Marcar como leído" en una tarjeta
  marcarLeido(idAviso: number): void {
    const usuario = this.sesion.usuario();
    if (usuario) {
      this.avisosService.marcarLeido(usuario.id, idAviso);
    }
  }

  // El profesor solo puede editar y borrar los avisos que ha publicado él
  puedeGestionar(aviso: Aviso): boolean {
    const usuario = this.sesion.usuario();
    return !!usuario && usuario.rol === 'profesor' && aviso.idAutor === usuario.id;
  }

  editar(idAviso: number): void {
    this.router.navigate(['/editar-aviso', idAviso]);
  }

  borrar(idAviso: number): void {
    this.avisosService.borrarAviso(idAviso);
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
