import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONTENT, Project } from '../data/content';
import { ClassicCvPage } from './classic-cv.page';

describe('ClassicCvPage', () => {
  beforeEach(() => {
    localStorage.setItem('lang', 'es');
    TestBed.configureTestingModule({
      imports: [ClassicCvPage],
      providers: [provideRouter([])],
    });
  });

  it('separa las habilidades en término y detalle', () => {
    const page = TestBed.createComponent(ClassicCvPage).componentInstance;
    expect(page.term('Front-End: JavaScript, Angular')).toBe('Front-End');
    expect(page.detail('Front-End: JavaScript, Angular')).toBe('JavaScript, Angular');
    expect(page.term('Sin dos puntos')).toBe('Sin dos puntos');
    expect(page.detail('Sin dos puntos')).toBe('');
  });

  it('agrupa los proyectos por tipo', () => {
    const page = TestBed.createComponent(ClassicCvPage).componentInstance;
    const p = (title: string, type: Project['type']): Project => ({
      type,
      title,
      highlights: [],
      year: '2026',
      summary: '',
      stack: [],
      features: [],
      links: [],
    });
    const list = [p('A', 'front'), p('B', 'back'), p('C', 'front')];
    expect(page.byType(list, 'front').map((x) => x.title)).toEqual(['A', 'C']);
    expect(page.byType(list, 'devops')).toEqual([]);
  });

  it('pinta el nombre y una sección por cada bloque del CV', async () => {
    const fixture = TestBed.createComponent(ClassicCvPage);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('h1')?.textContent).toContain(CONTENT.es.rooms[0].title);
    expect(el.querySelectorAll('section.sec').length).toBe(CONTENT.es.rooms.length - 1);
    expect(el.querySelector('#proyectos details.project')).not.toBeNull();
  });
});
