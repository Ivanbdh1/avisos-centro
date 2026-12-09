import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Aviso } from '../../models/aviso';
import { ProximasFechas } from './proximas-fechas.component';

registerLocaleData(localeEs);

// Fecha de dentro de "dias" días con el formato AAAA-MM-DD
function enDias(dias: number): string {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// Avisos de prueba inventados, desordenados a propósito
const avisosDePrueba: Aviso[] = [
  { id: 1, titulo: 'Examen en 5 días', descripcion: '', tipo: 'examen', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-01-01', fechaEvento: enDias(5), urgente: false },
  { id: 2, titulo: 'Entrega ya pasada', descripcion: '', tipo: 'entrega', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-01-01', fechaEvento: enDias(-1), urgente: false },
  { id: 3, titulo: 'Entrega mañana', descripcion: '', tipo: 'entrega', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-01-01', fechaEvento: enDias(1), urgente: false },
  { id: 4, titulo: 'Aviso general', descripcion: '', tipo: 'general', idModulo: null, idAutor: 1, fechaPublicacion: '2026-01-01', urgente: false },
  { id: 5, titulo: 'Entrega hoy', descripcion: '', tipo: 'entrega', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-01-01', fechaEvento: enDias(0), urgente: false },
];

describe('ProximasFechas', () => {
  let fixture: ComponentFixture<ProximasFechas>;
  let html: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProximasFechas],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: LOCALE_ID, useValue: 'es' }],
    }).compileComponents();
    const http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProximasFechas);
    await fixture.whenStable();
    http.expectOne('datos/modulos.json').flush([{ id: 1, nombre: 'Módulo de prueba', curso: 'X' }]);
    http.expectOne('datos/usuarios.json').flush([]);
    http.expectOne('datos/avisos.json').flush(avisosDePrueba);
    await new Promise((resolve) => setTimeout(resolve, 0)); // espera a la carga (ver skill testing-angular)
    await fixture.whenStable();
    html = fixture.nativeElement as HTMLElement;
  });

  it('solo salen entregas y exámenes de hoy en adelante, ordenados por fecha', () => {
    const titulos = [...html.querySelectorAll('.ticket h2')].map((h) => h.textContent);
    expect(titulos).toEqual(['Entrega hoy', 'Entrega mañana', 'Examen en 5 días']);
  });

  it('muestra "Hoy", "Mañana" o "Faltan N días" según lo que queda', () => {
    const cuentas = [...html.querySelectorAll('.cuenta')].map((c) => c.textContent?.replace(/\s+/g, ' ').trim());
    expect(cuentas).toEqual(['Hoy', 'Mañana', 'Faltan 5 días']);
  });

  it('marca como "pronto" lo que queda a 2 días o menos', () => {
    const pronto = [...html.querySelectorAll('.cuenta')].map((c) => c.classList.contains('pronto'));
    expect(pronto).toEqual([true, true, false]);
  });
});
