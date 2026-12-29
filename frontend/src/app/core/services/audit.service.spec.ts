import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuditService } from './audit.service';
import { environment } from '../../../environments/environment';

describe('AuditService', () => {
  let service: AuditService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuditService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('list should GET with page param', () => {
    service.list(2).subscribe();
    const req = http.expectOne(r => r.url === `${environment.apiUrl}/audit-logs/`);
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('page_size')).toBe('25');
    req.flush({ results: [], count: 0 });
  });

  it('list should include action filter', () => {
    service.list(1, 'login_success').subscribe();
    const req = http.expectOne(r => r.url === `${environment.apiUrl}/audit-logs/`);
    expect(req.request.params.get('action')).toBe('login_success');
    req.flush({ results: [], count: 0 });
  });
});
