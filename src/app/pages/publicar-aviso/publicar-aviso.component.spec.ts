import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { AvisosService, fechaHoy } from '../../services/avisos.service';
import { SesionService } from '../../services/sesion.service';
import { PublicarAviso } from './publicar-aviso.component';

// Crea el formulario como si se hubiera entrado por /publicar-aviso (sin id) o /editar-aviso/:id (con id)
async function prepararFormulario(idEnRuta: string | null) {
  localStorage.clear();
  await TestBed.configureTestingModule({
    imports: [PublicarAviso],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(idEnRuta ? { id: idEnRuta } : {}) } } },
    ],
  }).compileComponents();
}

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
    await prepararFormulario(null);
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

// Modo edición: la misma pantalla con un aviso ya existente
describe('PublicarAviso (editar)', () => {
  let fixture: ComponentFixture<PublicarAviso>;
  let html: HTMLElement;
  let navegar: ReturnType<typeof vi.spyOn>;
  const avisoExistente = {
    id: 5, titulo: 'Original', descripcion: 'Texto original', tipo: 'examen', idModulo: 1, idAutor: 1,
    fechaPublicacion: '2026-11-01', fechaEvento: '2026-11-20', urgente: false, // fecha ya pasada
  };

  // Abre /editar-aviso/<id> con el profesor 1 y unos avisos de prueba
  async function abrirEdicion(id: string) {
    await prepararFormulario(id);
    navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const http = TestBed.inject(HttpTestingController);
    localStorage.setItem('avisoscentro.idUsuario', '1');
    fixture = TestBed.createComponent(PublicarAviso);
    await fixture.whenStable();
    http.expectOne('datos/modulos.json').flush([{ id: 1, nombre: 'Módulo de prueba', curso: 'X' }]);
    http.expectOne('datos/usuarios.json').flush([{ id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' }]);
    http.expectOne('datos/avisos.json').flush([avisoExistente, { ...avisoExistente, id: 6, idAutor: 99 }]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
    html = fixture.nativeElement as HTMLElement;
  }

  it('rellena el formulario con el aviso y al guardar cambia ese aviso sin crear otro', async () => {
    await abrirEdicion('5');
    expect(html.querySelector('h1')?.textContent).toContain('Editar aviso');
    expect((html.querySelector('#titulo') as HTMLInputElement).value).toBe('Original');
    expect((html.querySelector('#tipo') as HTMLSelectElement).value).toBe('examen');

    const titulo = html.querySelector('#titulo') as HTMLInputElement;
    titulo.value = 'Título nuevo';
    titulo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    (html.querySelector('button[type="submit"]') as HTMLButtonElement).click(); // conserva la fecha pasada: vale
    await fixture.whenStable();

    const avisos = TestBed.inject(AvisosService).avisos();
    expect(avisos.length).toBe(2);
    const editado = avisos.find((a) => a.id === 5)!;
    expect(editado.titulo).toBe('Título nuevo');
    expect(editado.fechaPublicacion).toBe('2026-11-01'); // no cambia
    expect(editado.idAutor).toBe(1);
    expect(navegar).toHaveBeenCalledWith(['/']);
  });

  it('no deja editar el aviso de otro profesor: vuelve a la lista', async () => {
    await abrirEdicion('6');
    expect(navegar).toHaveBeenCalledWith(['/']);
    expect((html.querySelector('#titulo') as HTMLInputElement).value).toBe('');
  });
});
