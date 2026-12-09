import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Icono } from './icono.component';

describe('Icono', () => {
  let fixture: ComponentFixture<Icono>;

  // Crea el icono con el nombre indicado y devuelve el HTML pintado
  async function pintar(nombre: string): Promise<HTMLElement> {
    fixture = TestBed.createComponent(Icono);
    fixture.componentRef.setInput('nombre', nombre);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Icono] }).compileComponents();
  });

  it('dibuja un svg decorativo para cada tipo de aviso', async () => {
    for (const tipo of ['cambio_aula', 'cambio_horario', 'ausencia', 'entrega', 'examen', 'general']) {
      const html = await pintar(tipo);
      const svg = html.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.children.length).toBeGreaterThan(0);
    }
  });

  it('usa el tamaño indicado', async () => {
    const html = await pintar('check');
    expect(html.querySelector('svg')?.getAttribute('width')).toBe('24');
  });
});
