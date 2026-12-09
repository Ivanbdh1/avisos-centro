import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltroAvisos } from './filtro-avisos.component';

describe('FiltroAvisos', () => {
  let fixture: ComponentFixture<FiltroAvisos>;
  let filtro: FiltroAvisos;
  let html: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FiltroAvisos] }).compileComponents();
    fixture = TestBed.createComponent(FiltroAvisos);
    filtro = fixture.componentInstance;
    fixture.componentRef.setInput('modulos', [
      { id: 1, nombre: 'Módulo A', curso: 'X' },
      { id: 2, nombre: 'Módulo B', curso: 'X' },
    ]);
    fixture.componentRef.setInput('total', 10);
    fixture.componentRef.setInput('mostrados', 4);
    await fixture.whenStable();
    html = fixture.nativeElement as HTMLElement;
  });

  it('ofrece "Todos los módulos" más un módulo por cada uno y un botón por tipo', () => {
    expect(html.querySelectorAll('select option').length).toBe(3);
    expect(html.querySelectorAll('.chip').length).toBe(6);
    expect(html.querySelector('label')?.getAttribute('for')).toBe('filtro-modulo');
    expect(html.textContent).toContain('Mostrando 4 de 10 avisos');
  });

  it('elegir un módulo y un tipo los guarda; pulsar el tipo otra vez lo quita', async () => {
    const select = html.querySelector('select') as HTMLSelectElement;
    select.value = '2';
    select.dispatchEvent(new Event('change'));
    expect(filtro.moduloElegido()).toBe(2);

    const chipExamen = [...html.querySelectorAll<HTMLButtonElement>('.chip')].find((c) => c.textContent?.includes('Examen'))!;
    chipExamen.click();
    await fixture.whenStable();
    expect(filtro.tipoElegido()).toBe('examen');
    expect(chipExamen.getAttribute('aria-pressed')).toBe('true');

    chipExamen.click();
    expect(filtro.tipoElegido()).toBeNull();
  });

  it('"Quitar filtros" solo aparece con filtros y los deja todos en blanco', async () => {
    expect(html.textContent).not.toContain('Quitar filtros');
    filtro.moduloElegido.set(1);
    filtro.tipoElegido.set('ausencia');
    await fixture.whenStable();
    const boton = [...html.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes('Quitar filtros'))!;
    boton.click();
    expect(filtro.moduloElegido()).toBeNull();
    expect(filtro.tipoElegido()).toBeNull();
  });
});
