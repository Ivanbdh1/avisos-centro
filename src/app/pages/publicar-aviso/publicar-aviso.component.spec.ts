import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AvisosService, fechaHoy } from '../../services/avisos.service';
import { SesionService } from '../../services/sesion.service';
import { PublicarAviso } from './publicar-aviso.component';

describe('PublicarAviso', () => {
  let fixture: ComponentFixture<PublicarAviso>;
  let html: HTMLElement;
  let navegar: ReturnType<typeof vi.spyOn>;

  // Escribe en un campo del formulario como lo haría una persona
  async function escribir(selector: string, valor: string) {
    const campo = html.querySelector(selector) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    campo.value = valor;
    campo.dispatchEvent(new Event(campo instanceof HTMLSelectElement ? 'change' : 'input'));
    await fixture.whenStable();
  }

  async function pulsarPublicar() {
    (html.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PublicarAviso],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PublicarAviso);
    await fixture.whenStable();
    http.expectOne('datos/modulos.json').flush([{ id: 1, nombre: 'Módulo de prueba', curso: 'X' }]);
    http.expectOne('datos/usuarios.json').flush([{ id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' }]);
    http.expectOne('datos/avisos.json').flush([]);
    await new Promise((resolve) => setTimeout(resolve, 0)); // espera a la carga (ver skill testing-angular)
    TestBed.inject(SesionService).entrar({ id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' });
    await fixture.whenStable();
    html = fixture.nativeElement as HTMLElement;
  });

  it('con los campos vacíos no publica y muestra los errores junto a cada campo', async () => {
    await pulsarPublicar();
    expect(TestBed.inject(AvisosService).avisos().length).toBe(0);
    expect(navegar).not.toHaveBeenCalled();
    expect(html.querySelector('#error-titulo')?.textContent).toContain('Escribe un título');
    expect(html.querySelector('#error-descripcion')).not.toBeNull();
    expect(html.querySelector('#error-tipo')).not.toBeNull();
    expect(html.querySelector('#titulo')?.getAttribute('aria-invalid')).toBe('true');
    expect(html.querySelector('[role="alert"]')?.textContent).toContain('3 campos');
  });

  it('el campo de fecha solo sale en entregas y exámenes; el módulo, en todos menos "general"', async () => {
    expect(html.querySelector('#fechaEvento')).toBeNull();
    await escribir('#tipo', 'examen');
    expect(html.querySelector('#fechaEvento')).not.toBeNull();
    expect(html.querySelector('#modulo')).not.toBeNull();
    await escribir('#tipo', 'general');
    expect(html.querySelector('#fechaEvento')).toBeNull();
    expect(html.querySelector('#modulo')).toBeNull();
  });

  it('con todo relleno publica el aviso a nombre del profesor y vuelve a la lista', async () => {
    await escribir('#titulo', 'Examen de prueba');
    await escribir('#descripcion', 'Entra el tema 1.');
    await escribir('#tipo', 'examen');
    await escribir('#modulo', '1');
    await escribir('#fechaEvento', fechaHoy()); // hoy vale
    (html.querySelector('#urgente') as HTMLInputElement).click();
    await fixture.whenStable();
    await pulsarPublicar();

    const avisos = TestBed.inject(AvisosService).avisos();
    expect(avisos.length).toBe(1);
    expect(avisos[0]).toMatchObject({
      titulo: 'Examen de prueba',
      tipo: 'examen',
      idModulo: 1,
      idAutor: 1,
      fechaEvento: fechaHoy(),
      urgente: true,
    });
    expect(navegar).toHaveBeenCalledWith(['/']);
  });

  it('no deja poner una fecha anterior a hoy', async () => {
    await escribir('#titulo', 'T');
    await escribir('#descripcion', 'D');
    await escribir('#tipo', 'entrega');
    await escribir('#modulo', '1');
    await escribir('#fechaEvento', '2020-01-01');
    await pulsarPublicar();
    expect(html.querySelector('#error-fecha')?.textContent).toContain('anterior a hoy');
    expect(TestBed.inject(AvisosService).avisos().length).toBe(0);
  });
});
