import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with light theme by default', () => {
    expect(service.isDark()).toBe(false);
  });

  it('toggle should switch to dark', () => {
    service.toggle();
    expect(service.isDark()).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('toggle twice should return to light', () => {
    service.toggle();
    service.toggle();
    expect(service.isDark()).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('should apply data-theme attribute to document', () => {
    service.toggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    service.toggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
