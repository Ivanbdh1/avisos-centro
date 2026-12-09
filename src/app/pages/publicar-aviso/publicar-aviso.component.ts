import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Aviso, ETIQUETAS_TIPO, TIPOS_AVISO, TipoAviso } from '../../models/aviso';
import { AvisosService, fechaHoy } from '../../services/avisos.service';
import { SesionService } from '../../services/sesion.service';

// Errores posibles del formulario (si un campo está bien, no aparece)
interface ErroresFormulario {
  titulo?: string;
  descripcion?: string;
  tipo?: string;
  modulo?: string;
  fechaEvento?: string;
}

// Formulario para que el profesorado publique un aviso (H2).
// La misma pantalla sirve para editar uno suyo, en la ruta /editar-aviso/:id
@Component({
  imports: [FormsModule],
  selector: 'app-publicar-aviso',
  styleUrl: './publicar-aviso.component.css',
  templateUrl: './publicar-aviso.component.html',
})
export class PublicarAviso implements OnInit {
  protected readonly avisosService = inject(AvisosService);
  private sesion = inject(SesionService);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);

  protected readonly tipos = TIPOS_AVISO;
  protected readonly etiquetas = ETIQUETAS_TIPO;
  protected readonly hoy = fechaHoy();

  // Aviso que se está editando (null = se está creando uno nuevo)
  protected readonly original = signal<Aviso | null>(null);

  // Un signal por campo del formulario (ngModel los mantiene al día)
  protected readonly titulo = signal('');
  protected readonly descripcion = signal('');
  protected readonly tipo = signal<TipoAviso | ''>('');
  protected readonly modulo = signal(''); // id del módulo como texto ('' = sin elegir)
  protected readonly fechaEvento = signal('');
  protected readonly urgente = signal(false);

  // Los errores solo se enseñan después de pulsar el botón de enviar
  protected readonly intentado = signal(false);

  // La fecha solo hace falta en entregas y exámenes; el módulo en todos menos en "general"
  protected readonly necesitaFecha = computed(() => this.tipo() === 'entrega' || this.tipo() === 'examen');
  protected readonly necesitaModulo = computed(() => this.tipo() !== '' && this.tipo() !== 'general');

  // Lista de errores del formulario en este momento
  protected readonly errores = computed<ErroresFormulario>(() => {
    const errores: ErroresFormulario = {};
    if (this.titulo().trim() === '') {
      errores.titulo = 'Escribe un título.';
    }
    if (this.descripcion().trim() === '') {
      errores.descripcion = 'Escribe una descripción.';
    }
    if (this.tipo() === '') {
      errores.tipo = 'Elige el tipo de aviso.';
    }
    if (this.necesitaModulo() && this.modulo() === '') {
      errores.modulo = 'Elige el módulo.';
    }
    if (this.necesitaFecha()) {
      if (this.fechaEvento() === '') {
        errores.fechaEvento = 'Elige la fecha de la entrega o del examen.';
      } else if (this.fechaEvento() < this.hoy && this.fechaEvento() !== this.original()?.fechaEvento) {
        // (al editar se permite dejar la fecha que ya tenía, aunque haya pasado)
        errores.fechaEvento = 'La fecha no puede ser anterior a hoy.';
      }
    }
    return errores;
  });

  protected readonly numeroErrores = computed(() => Object.keys(this.errores()).length);

  async ngOnInit(): Promise<void> {
    await this.avisosService.cargarDatos();

    // Si la ruta trae un id, se está editando: se rellena el formulario con ese aviso
    const id = this.ruta.snapshot.paramMap.get('id');
    if (id !== null) {
      const aviso = this.avisosService.avisos().find((a) => a.id === Number(id));
      const usuario = this.sesion.usuario();
      // Solo se puede editar un aviso que existe y que es del propio profesor
      if (!aviso || !usuario || aviso.idAutor !== usuario.id) {
        this.router.navigate(['/']);
        return;
      }
      this.original.set(aviso);
      this.titulo.set(aviso.titulo);
      this.descripcion.set(aviso.descripcion);
      this.tipo.set(aviso.tipo);
      this.modulo.set(aviso.idModulo === null ? '' : String(aviso.idModulo));
      this.fechaEvento.set(aviso.fechaEvento ?? '');
      this.urgente.set(aviso.urgente);
    }
  }

  // Publica el aviso (o guarda los cambios) si el formulario no tiene errores y vuelve a la lista
  enviar(): void {
    this.intentado.set(true);
    const autor = this.sesion.usuario();
    if (this.numeroErrores() > 0 || !autor) {
      return;
    }
    const datos = {
      titulo: this.titulo().trim(),
      descripcion: this.descripcion().trim(),
      tipo: this.tipo() as TipoAviso,
      idModulo: this.necesitaModulo() ? Number(this.modulo()) : null,
      idAutor: autor.id,
      fechaEvento: this.necesitaFecha() ? this.fechaEvento() : undefined,
      urgente: this.urgente(),
    };
    const original = this.original();
    if (original) {
      // Editar: se mantienen el id, el autor y la fecha de publicación originales
      this.avisosService.editarAviso({ ...datos, id: original.id, idAutor: original.idAutor, fechaPublicacion: original.fechaPublicacion });
    } else {
      this.avisosService.publicarAviso(datos);
    }
    this.router.navigate(['/']);
  }
}
