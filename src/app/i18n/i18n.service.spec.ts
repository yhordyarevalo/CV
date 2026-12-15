import { TestBed } from '@angular/core/testing';
import { CONTENT } from '../data/content';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('respeta el idioma guardado por el usuario', () => {
    localStorage.setItem('lang', 'en');
    const i18n = TestBed.inject(I18nService);
    expect(i18n.lang()).toBe('en');
    expect(i18n.rooms()).toBe(CONTENT.en.rooms);
  });

  it('ignora valores guardados que no son un idioma soportado', () => {
    localStorage.setItem('lang', 'fr');
    const i18n = TestBed.inject(I18nService);
    expect(['es', 'en']).toContain(i18n.lang());
  });

  it('al cambiar de idioma actualiza textos, <html lang> y localStorage', () => {
    localStorage.setItem('lang', 'es');
    const i18n = TestBed.inject(I18nService);

    i18n.set('en');

    expect(i18n.ui().print).toBe(CONTENT.en.ui.print);
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
  });
});
