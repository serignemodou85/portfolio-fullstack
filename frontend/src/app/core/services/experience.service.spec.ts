import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ExperienceService } from './experience.service';
import { environment } from '../../../environments/environment';

describe('ExperienceService', () => {
  let service: ExperienceService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/experiences`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ExperienceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getExperiences should return items from array response', () => {
    const mock = [{ id: 1, title: 'Dev' }];
    service.getExperiences().subscribe(items => {
      expect(items).toEqual(mock as any);
    });
    http.expectOne(`${url}/`).flush(mock);
  });

  it('getExperiences should return items from paginated response', () => {
    const mock = { results: [{ id: 1 }], next: null };
    service.getExperiences().subscribe(items => {
      expect(items).toEqual(mock.results as any);
    });
    http.expectOne(`${url}/`).flush(mock);
  });

  it('createExperience should POST FormData', () => {
    const fd = new FormData();
    fd.append('title', 'Test');
    service.createExperience(fd).subscribe();
    const req = http.expectOne(`${url}/`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, title: 'Test' });
  });

  it('updateExperience should PATCH', () => {
    const fd = new FormData();
    service.updateExperience(1, fd).subscribe();
    const req = http.expectOne(`${url}/1/`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 1 });
  });

  it('deleteExperience should DELETE', () => {
    service.deleteExperience(1).subscribe();
    const req = http.expectOne(`${url}/1/`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('archiveExperience should POST to archive endpoint', () => {
    service.archiveExperience(1).subscribe();
    const req = http.expectOne(`${url}/1/archive/`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, is_archived: true });
  });

  it('restoreExperience should POST to restore endpoint', () => {
    service.restoreExperience(1).subscribe();
    const req = http.expectOne(`${url}/1/restore/`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, is_archived: false });
  });
});
