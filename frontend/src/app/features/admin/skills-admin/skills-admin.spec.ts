import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { SkillsAdmin } from './skills-admin';

describe('SkillsAdmin', () => {
  let component: SkillsAdmin;
  let fixture: ComponentFixture<SkillsAdmin>;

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
      imports: [SkillsAdmin],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(SkillsAdmin);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('stats should compute correctly', () => {
    component.categories.set([
      { id: 1, name: 'Data', is_archived: false },
      { id: 2, name: 'Old', is_archived: true },
    ] as any);
    component.skills.set([
      { id: 1, name: 'Python', is_archived: false },
    ] as any);
    const stats = component.stats();
    expect(stats.totalCat).toBe(2);
    expect(stats.activeCat).toBe(1);
    expect(stats.totalSkill).toBe(1);
  });

  it('openEditCat should populate form', () => {
    component.openEditCat({ id: 1, name: 'Data', icon: 'database', order: 0 } as any);
    expect(component.editCatModalOpen()).toBe(true);
    expect(component.editCatForm.name).toBe('Data');
  });

  it('closeEditCat should close modal', () => {
    component.editCatModalOpen.set(true);
    component.closeEditCat();
    expect(component.editCatModalOpen()).toBe(false);
  });

  it('openEditSkill should populate form', () => {
    component.openEditSkill({
      id: 1, name: 'Python', category: 1, proficiency: 3, percentage: 80, icon: 'python', years_of_experience: 5, order: 0
    } as any);
    expect(component.editSkillModalOpen()).toBe(true);
    expect(component.editSkillForm.name).toBe('Python');
  });
});
