import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { ContactForm } from './contact-form';
import { environment } from '../../../../environments/environment';

describe('ContactForm', () => {
  let component: ContactForm;
  let fixture: ComponentFixture<ContactForm>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactForm],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactForm);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with empty form and no alerts', () => {
    expect(component.formData.name).toBe('');
    expect(component.formData.email).toBe('');
    expect(component.loading()).toBeFalsy();
    expect(component.success()).toBeFalsy();
    expect(component.error()).toBeFalsy();
    expect(component.warning()).toBeNull();
  });

  it('should not submit when form is invalid', () => {
    const mockForm = { invalid: true, controls: { name: { markAsTouched: vi.fn() } } } as any;
    component.onSubmit(mockForm);

    expect(component.loading()).toBeFalsy();
    httpMock.expectNone(`${environment.apiUrl}/contact/`);
  });

  it('should send message and show success', () => {
    component.formData = {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Test',
      message: 'Hello'
    };

    const mockForm = {
      invalid: false,
      controls: {},
      resetForm: vi.fn()
    } as any;

    component.onSubmit(mockForm);
    expect(component.loading()).toBeTruthy();

    const req = httpMock.expectOne(`${environment.apiUrl}/contact/`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('Test User');
    req.flush({ id: 1 });

    expect(component.success()).toBeTruthy();
    expect(component.loading()).toBeFalsy();
    expect(component.formData.name).toBe('');
    expect(mockForm.resetForm).toHaveBeenCalled();
  });

  it('should show error on failure', () => {
    component.formData = {
      name: 'Test',
      email: 'test@test.com',
      subject: 'Sub',
      message: 'Msg'
    };

    const mockForm = { invalid: false, controls: {} } as any;
    component.onSubmit(mockForm);

    const req = httpMock.expectOne(`${environment.apiUrl}/contact/`);
    req.flush({}, { status: 500, statusText: 'Server Error' });

    expect(component.error()).toBeTruthy();
    expect(component.loading()).toBeFalsy();
  });

  it('should show email warning when returned', () => {
    component.formData = {
      name: 'Test',
      email: 'test@yopmail.com',
      subject: 'Sub',
      message: 'Msg'
    };

    const mockForm = { invalid: false, controls: {}, resetForm: vi.fn() } as any;
    component.onSubmit(mockForm);

    const req = httpMock.expectOne(`${environment.apiUrl}/contact/`);
    req.flush({ id: 1, email_warning: 'Disposable email detected' });

    expect(component.warning()).toBe('Disposable email detected');
  });
});
