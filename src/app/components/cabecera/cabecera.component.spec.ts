import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AvisosService } from '../../services/avisos.service';
import { SesionService } from '../../services/sesion.service';
import { Cabecera } from './cabecera.component';

describe('Cabecera', () => {
  let fixture: ComponentFixture<Cabecera>;
  let sesion: SesionService;
  let html: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Cabecera],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    // Se cargan unos usuarios de prueba
    const http = TestBed.inject(HttpTestingController);
    const carga = TestBed.inject(AvisosService).cargarDatos();
    http.expectOne('datos/modulos.json').flush([]);
    http.expectOne('datos/usuarios.json').flush([
      { id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' },
      { id: 2, nombre: 'Alumno Prueba', rol: 'alumno', curso: 'X' },
    ]);
    http.expectOne('datos/avisos.json').flush([]);
    await carga;
    sesion = TestBed.inject(SesionService);
    fixture = TestBed.createComponent(Cabecera);
    html = fixture.nativeElement as HTMLElement;
  });

  it('sin usuario solo muestra el logotipo', async () => {
    await fixture.whenStable();
    expect(html.textContent).toContain('AvisosCentro');
    expect(html.querySelector('.usuario')).toBeNull();
  });

  it('con usuario muestra su nombre y su rol', async () => {
    sesion.entrar({ id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' });
    await fixture.whenStable();
    expect(html.querySelector('.quien')?.textContent).toContain('Profe Prueba');
    expect(html.querySelector('.rol')?.textContent).toContain('Profesor/a');
  });

  it('el botón Salir cierra la sesión y vuelve a /entrar', async () => {
    sesion.entrar({ id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' });
    await fixture.whenStable();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (html.querySelector('.usuario button') as HTMLButtonElement).click();
    expect(sesion.usuario()).toBeNull();
    expect(navegar).toHaveBeenCalledWith(['/entrar']);
  });

  it('el enlace Publicar aviso solo lo ve el profesorado', async () => {
    sesion.entrar({ id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'X' });
    await fixture.whenStable();
    expect(html.querySelector('nav')?.textContent).toContain('Publicar aviso');

    sesion.entrar({ id: 2, nombre: 'Alumno Prueba', rol: 'alumno', curso: 'X' });
    await fixture.whenStable();
    expect(html.querySelector('nav')?.textContent).toContain('Próximas fechas');
    expect(html.querySelector('nav')?.textContent).not.toContain('Publicar aviso');
  });
});
