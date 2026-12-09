import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit } from '@angular/core';
import { Icono } from '../../components/icono/icono.component';
import { Aviso, ETIQUETAS_TIPO } from '../../models/aviso';
import { AvisosService, diasHasta } from '../../services/avisos.service';

// Pantalla con las entregas y exámenes que quedan por delante (H4)
@Component({
  imports: [DatePipe, Icono],
  selector: 'app-proximas-fechas',
  styleUrl: './proximas-fechas.component.css',
  templateUrl: './proximas-fechas.component.html',
})
export class ProximasFechas implements OnInit {
  protected readonly avisosService = inject(AvisosService);
  protected readonly etiquetas = ETIQUETAS_TIPO;

  // Solo entregas y exámenes de hoy en adelante, de la fecha más cercana a la más lejana
  protected readonly proximas = computed(() =>
    this.avisosService
      .avisos()
      .filter((a) => (a.tipo === 'entrega' || a.tipo === 'examen') && a.fechaEvento && diasHasta(a.fechaEvento) >= 0)
      .sort((a, b) => a.fechaEvento!.localeCompare(b.fechaEvento!) || a.id - b.id),
  );

  ngOnInit(): void {
    this.avisosService.cargarDatos();
  }

  // Días que faltan para el aviso (0 = hoy, 1 = mañana...)
  dias(aviso: Aviso): number {
    return diasHasta(aviso.fechaEvento!);
  }

  // Nombre del módulo de un aviso
  nombreModulo(idModulo: number | null): string {
    return this.avisosService.modulos().find((m) => m.id === idModulo)?.nombre ?? 'Todo el centro';
  }
}
