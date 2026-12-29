import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { AuditLog } from './audit-log';

describe('AuditLog', () => {
  let component: AuditLog;
  let fixture: ComponentFixture<AuditLog>;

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
      imports: [AuditLog],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(AuditLog);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tone should return danger for login_failed', () => {
    expect(component.tone('login_failed')).toBe('danger');
    expect(component.tone('delete')).toBe('danger');
  });

  it('tone should return success for login_success', () => {
    expect(component.tone('login_success')).toBe('success');
    expect(component.tone('create')).toBe('success');
  });

  it('tone should return neutral for unknown', () => {
    expect(component.tone('logout')).toBe('neutral');
  });

  it('hasChanges should return false for empty changes', () => {
    expect(component.hasChanges({ changes: {} } as any)).toBe(false);
  });

  it('hasChanges should return true when changes exist', () => {
    expect(component.hasChanges({ changes: { title: { old: 'a', new: 'b' } } } as any)).toBe(true);
  });

  it('target should format model and repr', () => {
    expect(component.target({ model_name: 'projects.Project', object_repr: 'Mon projet', object_id: '1' } as any))
      .toBe('Project · Mon projet');
  });
});
