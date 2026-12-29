import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { ExperienceAdmin } from './experience-admin';

describe('ExperienceAdmin', () => {
  let component: ExperienceAdmin;
  let fixture: ComponentFixture<ExperienceAdmin>;

  beforeEach(async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false, media: query, onchange: null,
        addListener: vi.fn(), removeListener: vi.fn(),
        addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
      })),
    });

    await TestBed.configureTestingModule({
      imports: [ExperienceAdmin],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ExperienceAdmin);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with empty experiences', () => {
    expect(component.experiences()).toEqual([]);
  });

  it('stats should compute correctly', () => {
    component.experiences.set([
      { id: 1, is_archived: false },
      { id: 2, is_archived: true },
    ] as any);
    expect(component.stats.total()).toBe(2);
    expect(component.stats.active()).toBe(1);
    expect(component.stats.archived()).toBe(1);
  });

  it('openEdit should populate form and open modal', () => {
    const exp = {
      id: 1, type: 'work', title: 'Dev', company: 'Corp', location: 'Paris',
      description: 'Desc', start_date: '2024-01-01', end_date: '', is_current: true, order: 0
    } as any;
    component.openEdit(exp);
    expect(component.editModalOpen()).toBe(true);
    expect(component.editForm.title).toBe('Dev');
  });

  it('closeEdit should close modal', () => {
    component.editModalOpen.set(true);
    component.closeEdit();
    expect(component.editModalOpen()).toBe(false);
  });
});
