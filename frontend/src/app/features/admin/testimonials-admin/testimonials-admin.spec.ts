import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { TestimonialsAdmin } from './testimonials-admin';

describe('TestimonialsAdmin', () => {
  let component: TestimonialsAdmin;
  let fixture: ComponentFixture<TestimonialsAdmin>;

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
      imports: [TestimonialsAdmin],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(TestimonialsAdmin);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('stats should compute', () => {
    component.items.set([
      { id: 1, is_published: true, is_archived: false },
      { id: 2, is_published: false, is_archived: true },
    ] as any);
    expect(component.stats.total()).toBe(2);
    expect(component.stats.published()).toBe(1);
    expect(component.stats.archived()).toBe(1);
  });

  it('openEdit should populate form', () => {
    component.openEdit({
      id: 1, author_name: 'Alice', author_role: 'CTO', company: 'Corp',
      content: 'Great', linkedin_url: '', is_published: true, order: 0
    } as any);
    expect(component.editModalOpen()).toBe(true);
    expect(component.editForm.author_name).toBe('Alice');
  });

  it('initials should extract first letters', () => {
    expect(component.initials('Modou Fall')).toBe('MF');
    expect(component.initials('Alice')).toBe('A');
  });
});
