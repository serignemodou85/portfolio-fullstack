import { TestBed } from '@angular/core/testing';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to fr', () => {
    expect(service.current).toBe('fr');
    expect(service.lang()).toBe('fr');
  });

  it('toggle should switch to en', () => {
    service.toggle();
    expect(service.current).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
  });

  it('toggle twice should return to fr', () => {
    service.toggle();
    service.toggle();
    expect(service.current).toBe('fr');
  });

  it('t should return French text by default', () => {
    expect(service.t('nav.home')).toBe('Accueil');
  });

  it('t should return English after toggle', () => {
    service.toggle();
    expect(service.t('nav.home')).toBe('Home');
  });

  it('t should return key for unknown keys', () => {
    expect(service.t('nonexistent.key')).toBe('nonexistent.key');
  });
});
