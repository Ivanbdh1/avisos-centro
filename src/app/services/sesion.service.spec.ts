import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Usuario } from '../models/usuario';
import { AvisosService } from './avisos.service';
import { SesionService } from './sesion.service';

// Usuarios de prueba inventados
const usuariosDePrueba: Usuario[] = [
  { id: 1, nombre: 'Profe de prueba', rol: 'profesor', curso: 'Profesorado' },
  { id: 2, nombre: 'Alumno de prueba', rol: 'alumno', curso: '2º DAW' },
];

describe('SesionService', () => {
  // Crea los servicios de cero (como si se recargara la página) y carga los usuarios
  async function crearServicios() {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const avisosService = TestBed.inject(AvisosService);
    const sesion = TestBed.inject(SesionService);
    const http = TestBed.inject(HttpTestingController);
    const carga = avisosService.cargarDatos();
    http.expectOne('datos/modulos.json').flush([]);
    http.expectOne('datos/usuarios.json').flush(usuariosDePrueba);
    http.match('datos/avisos.json').forEach((peticion) => peticion.flush([]));
    await carga;
    return sesion;
  }

  beforeEach(() => localStorage.clear());

  it('al empezar no hay ningún usuario', async () => {
    const sesion = await crearServicios();
    expect(sesion.usuario()).toBeNull();
  });

  it('entrar guarda el usuario y su rol, y sigue ahí al recargar', async () => {
    let sesion = await crearServicios();
    sesion.entrar(usuariosDePrueba[1]);
    expect(sesion.usuario()?.nombre).toBe('Alumno de prueba');
    expect(sesion.esAlumno()).toBe(true);
    expect(sesion.esProfesor()).toBe(false);

    sesion = await crearServicios(); // "recargar"
    expect(sesion.usuario()?.nombre).toBe('Alumno de prueba');
  });

  it('salir quita el usuario también del navegador', async () => {
    let sesion = await crearServicios();
    sesion.entrar(usuariosDePrueba[0]);
    sesion.salir();
    expect(sesion.usuario()).toBeNull();

    sesion = await crearServicios();
    expect(sesion.usuario()).toBeNull();
  });
});
