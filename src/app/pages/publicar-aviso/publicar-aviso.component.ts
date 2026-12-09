import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ETIQUETAS_TIPO, TIPOS_AVISO, TipoAviso } from '../../models/aviso';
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

// Formulario para que el profesorado publique un aviso (H2)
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

  protected readonly tipos = TIPOS_AVISO;
  protected readonly etiquetas = ETIQUETAS_TIPO;
  protected readonly hoy = fechaHoy();

  // Un signal por campo del formulario (ngModel los mantiene al día)
  protected readonly titulo = signal('');
  protected readonly descripcion = signal('');
  protected readonly tipo = signal<TipoAviso | ''>('');
  protected readonly modulo = signal(''); // id del módulo como texto ('' = sin elegir)
  protected readonly fechaEvento = signal('');
  protected readonly urgente = signal(false);

  // Los errores solo se enseñan después de pulsar "Publicar"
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
      } else if (this.fechaEvento() < this.hoy) {
        errores.fechaEvento = 'La fecha no puede ser anterior a hoy.';
      }
    }
    return errores;
  });

  protected readonly numeroErrores = computed(() => Object.keys(this.errores()).length);

  ngOnInit(): void {
    this.avisosService.cargarDatos();
  }

  // Publica el aviso si el formulario no tiene errores y vuelve a la lista
  publicar(): void {
    this.intentado.set(true);
    const autor = this.sesion.usuario();
    if (this.numeroErrores() > 0 || !autor) {
      return;
    }
    const tipo = this.tipo() as TipoAviso;
    this.avisosService.publicarAviso({
      titulo: this.titulo().trim(),
      descripcion: this.descripcion().trim(),
      tipo,
      idModulo: this.necesitaModulo() ? Number(this.modulo()) : null,
      idAutor: autor.id,
      fechaEvento: this.necesitaFecha() ? this.fechaEvento() : undefined,
      urgente: this.urgente(),
    });
    this.router.navigate(['/']);
  }
}
