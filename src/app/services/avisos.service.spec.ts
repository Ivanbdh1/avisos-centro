import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Aviso } from '../models/aviso';
import { AvisosService, diasHasta, fechaHoy } from './avisos.service';

// Datos de prueba inventados (no son los JSON reales)
const avisosDePrueba: Aviso[] = [
  { id: 1, titulo: 'Antiguo', descripcion: 'a', tipo: 'general', idModulo: null, idAutor: 1, fechaPublicacion: '2026-11-01', urgente: false },
  { id: 2, titulo: 'Reciente', descripcion: 'b', tipo: 'ausencia', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-12-05', urgente: false },
  { id: 3, titulo: 'Medio', descripcion: 'c', tipo: 'entrega', idModulo: 1, idAutor: 1, fechaPublicacion: '2026-11-20', fechaEvento: '2026-12-30', urgente: false },
];

describe('AvisosService', () => {
  let servicio: AvisosService;
  let httpMock: HttpTestingController;

  // Crea el servicio de cero (como si se abriera la página)
  function crearServicio() {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(AvisosService);
    httpMock = TestBed.inject(HttpTestingController);
  }

  // Responde a las peticiones de los JSON con datos de prueba
  function responderJson(conAvisos: boolean) {
    httpMock.expectOne('datos/modulos.json').flush([]);
    httpMock.expectOne('datos/usuarios.json').flush([]);
    if (conAvisos) {
      httpMock.expectOne('datos/avisos.json').flush(avisosDePrueba);
    }
  }

  beforeEach(() => {
    localStorage.clear(); // cada prueba empieza sin datos guardados
    crearServicio();
  });

  it('devuelve los 3 avisos ordenados del más reciente al más antiguo', async () => {
    const carga = servicio.cargarDatos();
    responderJson(true);
    await carga;
    expect(servicio.avisosOrdenados().map((a) => a.titulo)).toEqual(['Reciente', 'Medio', 'Antiguo']);
  });

  it('si falla la lectura de los datos, marca errorCarga y no se cae', async () => {
    const carga = servicio.cargarDatos();
    httpMock.expectOne('datos/modulos.json').flush(null, { status: 500, statusText: 'Error' });
    httpMock.expectOne('datos/usuarios.json').flush([]);
    httpMock.expectOne('datos/avisos.json').flush([]);
    await carga;
    expect(servicio.errorCarga()).toBe(true);
    expect(servicio.cargado()).toBe(false);
  });

  it('publicar un aviso lo añade con id nuevo y fecha de hoy', async () => {
    const carga = servicio.cargarDatos();
    responderJson(true);
    await carga;
    const nuevo = servicio.publicarAviso({
      titulo: 'Nuevo', descripcion: 'd', tipo: 'general', idModulo: null, idAutor: 1, urgente: false,
    });
    expect(nuevo.id).toBe(4);
    expect(nuevo.fechaPublicacion).toBe(fechaHoy());
    expect(servicio.avisosOrdenados()[0].titulo).toBe('Nuevo');
    expect(servicio.avisos().length).toBe(4);
  });

  it('el aviso publicado sigue ahí al recargar la página', async () => {
    let carga = servicio.cargarDatos();
    responderJson(true);
    await carga;
    servicio.publicarAviso({
      titulo: 'Nuevo', descripcion: 'd', tipo: 'general', idModulo: null, idAutor: 1, urgente: false,
    });

    // "Recargar": servicio nuevo; ahora los avisos salen de localStorage y no del JSON
    crearServicio();
    carga = servicio.cargarDatos();
    responderJson(false);
    await carga;
    expect(servicio.avisos().length).toBe(4);
    expect(servicio.avisos().some((a) => a.titulo === 'Nuevo')).toBe(true);
    httpMock.verify(); // no se pidió avisos.json otra vez
  });

  it('marcar como leído se guarda por usuario, solo una vez y sigue ahí al recargar', async () => {
    const carga = servicio.cargarDatos();
    responderJson(true);
    await carga;
    servicio.marcarLeido(7, 2);
    servicio.marcarLeido(7, 2); // repetido: no se duplica
    expect(servicio.leidos().length).toBe(1);
    expect(servicio.leidos()[0].fechaLectura).toBe(fechaHoy());
    expect(servicio.estaLeido(7, 2)).toBe(true);
    expect(servicio.estaLeido(8, 2)).toBe(false); // otro alumno no lo ha leído

    crearServicio(); // "recargar"
    expect(servicio.estaLeido(7, 2)).toBe(true);
  });

  it('diasHasta calcula los días que faltan, también entre meses y años', () => {
    expect(diasHasta('2026-12-11', '2026-12-09')).toBe(2);
    expect(diasHasta('2026-12-09', '2026-12-09')).toBe(0);
    expect(diasHasta('2026-12-08', '2026-12-09')).toBe(-1);
    expect(diasHasta('2027-01-02', '2026-12-30')).toBe(3);
    expect(diasHasta('2026-03-30', '2026-03-27')).toBe(3); // semana del cambio de hora
  });

  it('editar cambia solo ese aviso y se guarda; borrar lo quita junto con sus leídos', async () => {
    const carga = servicio.cargarDatos();
    responderJson(true);
    await carga;
    servicio.marcarLeido(7, 2);
    servicio.marcarLeido(7, 3);

    servicio.editarAviso({ ...avisosDePrueba[1], titulo: 'Reciente editado', urgente: true });
    expect(servicio.avisos().find((a) => a.id === 2)?.titulo).toBe('Reciente editado');
    expect(servicio.avisos().find((a) => a.id === 1)?.titulo).toBe('Antiguo'); // los demás no cambian
    expect(servicio.avisos().length).toBe(3);

    servicio.borrarAviso(2);
    expect(servicio.avisos().map((a) => a.id)).toEqual([1, 3]);
    expect(servicio.estaLeido(7, 2)).toBe(false); // su marca de leído también se borró
    expect(servicio.estaLeido(7, 3)).toBe(true);

    crearServicio(); // "recargar"
    expect(JSON.parse(localStorage.getItem('avisoscentro.avisos')!).length).toBe(2);
  });
});
