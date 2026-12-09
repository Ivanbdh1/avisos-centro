import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Aviso } from '../../models/aviso';
import { Usuario } from '../../models/usuario';
import { SesionService } from '../../services/sesion.service';
import { ListaAvisos } from './lista-avisos.component';

registerLocaleData(localeEs);

// Datos de prueba inventados
const avisosDePrueba: Aviso[] = [
  { id: 1, titulo: 'Antiguo', descripcion: 'a', tipo: 'general', idModulo: null, idAutor: 1, fechaPublicacion: '2026-11-01', urgente: false },
  { id: 2, titulo: 'Reciente', descripcion: 'b', tipo: 'ausencia', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-12-05', urgente: false },
  { id: 3, titulo: 'Medio', descripcion: 'c', tipo: 'cambio_aula', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-11-20', urgente: false },
];

// Espera a que el servicio termine de cargar (usa promesas que Angular no controla)
const esperarCarga = () => new Promise((resolve) => setTimeout(resolve, 0));

// Usuarios de prueba inventados
const usuariosDePrueba = [
  { id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' },
  { id: 2, nombre: 'Alumna Prueba', rol: 'alumno', curso: '2º DAW' },
];

describe('ListaAvisos', () => {
  let fixture: ComponentFixture<ListaAvisos>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ListaAvisos],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: LOCALE_ID, useValue: 'es' }],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ListaAvisos);
    await fixture.whenStable(); // se pinta "Cargando…" y se piden los datos
  });

  it('muestra los avisos del JSON, el más reciente primero', async () => {
    httpMock.expectOne('datos/modulos.json').flush([{ id: 1, nombre: 'Módulo de prueba', curso: '2º DAW' }]);
    httpMock.expectOne('datos/usuarios.json').flush([{ id: 1, nombre: 'Profe de prueba', rol: 'profesor', curso: 'X' }]);
    httpMock.expectOne('datos/avisos.json').flush(avisosDePrueba);
    await esperarCarga();
    await fixture.whenStable();

    const html = fixture.nativeElement as HTMLElement;
    const titulos = [...html.querySelectorAll('app-tarjeta-aviso h3')].map((h) => h.textContent);
    expect(titulos).toEqual(['Reciente', 'Medio', 'Antiguo']);
    expect(html.textContent).toContain('Módulo de prueba');
    expect(html.textContent).toContain('Todo el centro'); // el aviso "general"
  });

  it('muestra un mensaje de error si no se pueden cargar los datos', async () => {
    httpMock.expectOne('datos/modulos.json').flush(null, { status: 500, statusText: 'Error' });
    httpMock.expectOne('datos/usuarios.json').flush([]);
    httpMock.expectOne('datos/avisos.json').flush([]);
    await esperarCarga();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')).not.toBeNull();
  });

  // Carga los datos de prueba y espera a que se pinten
  async function cargarDatosDePrueba() {
    httpMock.expectOne('datos/modulos.json').flush([
      { id: 1, nombre: 'Módulo de prueba', curso: '2º DAW' },
      { id: 2, nombre: 'Otro módulo', curso: '2º DAW' },
    ]);
    httpMock.expectOne('datos/usuarios.json').flush(usuariosDePrueba);
    httpMock.expectOne('datos/avisos.json').flush(avisosDePrueba);
    await esperarCarga();
    await fixture.whenStable();
  }

  const titulosPintados = () =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('app-tarjeta-aviso h3')].map((h) => h.textContent);

  it('filtrar por módulo muestra solo sus avisos; añadir un tipo reduce más; quitar filtros los muestra todos', async () => {
    await cargarDatosDePrueba();
    const html = fixture.nativeElement as HTMLElement;

    const select = html.querySelector('select') as HTMLSelectElement;
    select.value = '1';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(titulosPintados()).toEqual(['Reciente', 'Medio']); // los 2 del módulo 1

    const chipAusencia = [...html.querySelectorAll<HTMLButtonElement>('.chip')].find((c) => c.textContent?.includes('Ausencia'))!;
    chipAusencia.click();
    await fixture.whenStable();
    expect(titulosPintados()).toEqual(['Reciente']);

    const quitar = [...html.querySelectorAll<HTMLButtonElement>('.filtros button')].find((b) => b.textContent?.includes('Quitar filtros'))!;
    quitar.click();
    await fixture.whenStable();
    expect(titulosPintados()).toEqual(['Reciente', 'Medio', 'Antiguo']);
  });

  it('si ningún aviso cumple los filtros muestra un mensaje', async () => {
    await cargarDatosDePrueba();
    const html = fixture.nativeElement as HTMLElement;
    const select = html.querySelector('select') as HTMLSelectElement;
    select.value = '2'; // este módulo no tiene avisos de prueba
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(titulosPintados()).toEqual([]);
    expect(html.textContent).toContain('No hay avisos con esos filtros');
  });

  it('el alumno ve cuántos avisos le quedan por leer y baja al marcar uno como leído', async () => {
    await cargarDatosDePrueba();
    TestBed.inject(SesionService).entrar(usuariosDePrueba[1] as Usuario);
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('.contador')?.textContent).toContain('Te quedan 3 avisos sin leer');

    (html.querySelector('.boton-leido') as HTMLButtonElement).click(); // la primera tarjeta: "Reciente"
    await fixture.whenStable();
    expect(html.querySelector('.contador')?.textContent).toContain('Te quedan 2 avisos sin leer');
    expect(html.querySelectorAll('article.leido').length).toBe(1);
    expect(localStorage.getItem('avisoscentro.leidos')).toContain('"idUsuario":2');
  });

  it('el profesorado no ve ni contador ni botones de leído', async () => {
    await cargarDatosDePrueba();
    TestBed.inject(SesionService).entrar(usuariosDePrueba[0] as Usuario);
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('.contador')).toBeNull();
    expect(html.querySelector('.boton-leido')).toBeNull();
  });

  it('el profesor ve Editar y Borrar solo en sus avisos y puede borrar uno', async () => {
    httpMock.expectOne('datos/modulos.json').flush([]);
    httpMock.expectOne('datos/usuarios.json').flush(usuariosDePrueba);
    httpMock.expectOne('datos/avisos.json').flush([
      { ...avisosDePrueba[0], id: 1, titulo: 'Mío', idAutor: 1 },
      { ...avisosDePrueba[1], id: 2, titulo: 'De otro profe', idAutor: 99 },
    ]);
    await esperarCarga();
    TestBed.inject(SesionService).entrar(usuariosDePrueba[0] as Usuario); // el profesor con id 1
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;

    const conBotones = [...html.querySelectorAll('app-tarjeta-aviso')].filter((t) => t.querySelector('.gestion'));
    expect(conBotones.length).toBe(1);
    expect(conBotones[0].querySelector('h3')?.textContent).toBe('Mío');

    const botones = [...conBotones[0].querySelectorAll<HTMLButtonElement>('.gestion button')];
    botones.find((b) => b.textContent?.includes('Borrar'))!.click();
    await fixture.whenStable();
    [...html.querySelectorAll<HTMLButtonElement>('.gestion button')].find((b) => b.textContent?.includes('Sí, borrar'))!.click();
    await fixture.whenStable();
    expect(titulosPintados()).toEqual(['De otro profe']);
  });

  it('el alumnado nunca ve Editar ni Borrar', async () => {
    await cargarDatosDePrueba();
    TestBed.inject(SesionService).entrar(usuariosDePrueba[1] as Usuario);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.gestion')).toBeNull();
  });

  it('la portada enseña cuántos avisos hay y cuántos son urgentes', async () => {
    await cargarDatosDePrueba();
    const cifras = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.cifras li')].map((c) => c.textContent?.replace(/\s+/g, ' ').trim());
    expect(cifras).toEqual(['3 avisos', '0 urgentes']); // en los datos de prueba no hay urgentes
  });

  it('los encabezados siguen un orden correcto: h1, luego h2 y luego h3 (sin saltos)', async () => {
    await cargarDatosDePrueba();
    const niveles = [...(fixture.nativeElement as HTMLElement).querySelectorAll('h1, h2, h3')].map((h) => Number(h.tagName[1]));
    expect(niveles.filter((n) => n === 1).length).toBe(1); // un solo h1
    for (let i = 1; i < niveles.length; i++) {
      expect(niveles[i] - niveles[i - 1]).toBeLessThanOrEqual(1); // nunca se salta un nivel
    }
  });
});
