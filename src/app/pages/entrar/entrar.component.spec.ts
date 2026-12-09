import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SesionService } from '../../services/sesion.service';
import { Entrar } from './entrar.component';

// Usuarios de prueba inventados
const usuariosDePrueba = [
  { id: 1, nombre: 'Profe Prueba', rol: 'profesor', curso: 'Profesorado' },
  { id: 2, nombre: 'Alumna Prueba', rol: 'alumno', curso: '2º DAW' },
];

describe('Entrar', () => {
  let fixture: ComponentFixture<Entrar>;
  let html: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Entrar],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Entrar);
    await fixture.whenStable();
    http.expectOne('datos/modulos.json').flush([]);
    http.expectOne('datos/usuarios.json').flush(usuariosDePrueba);
    http.expectOne('datos/avisos.json').flush([]);
    await new Promise((resolve) => setTimeout(resolve, 0)); // espera a la carga (ver skill testing-angular)
    await fixture.whenStable();
    html = fixture.nativeElement as HTMLElement;
  });

  it('muestra un botón por usuario, separados en alumnado y profesorado', () => {
    expect(html.querySelectorAll('button.usuario').length).toBe(2);
    expect(html.querySelector('button.alumno')?.textContent).toContain('Alumna Prueba');
    expect(html.querySelector('button.profesor')?.textContent).toContain('Profe Prueba');
  });

  it('al elegir un usuario entra con su rol y va a la lista de avisos', () => {
    const router = TestBed.inject(Router);
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    (html.querySelector('button.profesor') as HTMLButtonElement).click();

    const sesion = TestBed.inject(SesionService);
    expect(sesion.usuario()?.nombre).toBe('Profe Prueba');
    expect(sesion.esProfesor()).toBe(true);
    expect(navegar).toHaveBeenCalledWith(['/']);
  });
});
