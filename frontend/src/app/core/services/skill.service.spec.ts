import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SkillService } from './skill.service';
import { environment } from '../../../environments/environment';

describe('SkillService', () => {
  let service: SkillService;
  let http: HttpTestingController;
  const catUrl = `${environment.apiUrl}/skill-categories`;
  const skillUrl = `${environment.apiUrl}/skills`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(SkillService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getCategories should handle array response', () => {
    service.getCategories().subscribe(cats => expect(cats.length).toBe(1));
    http.expectOne(`${catUrl}/`).flush([{ id: 1, name: 'Data' }]);
  });

  it('getCategories should handle paginated response', () => {
    service.getCategories().subscribe(cats => expect(cats.length).toBe(1));
    http.expectOne(`${catUrl}/`).flush({ results: [{ id: 1 }] });
  });

  it('getCategoriesWithSkills should GET and cache', () => {
    service.getCategoriesWithSkills().subscribe();
    http.expectOne(`${catUrl}/with_skills/`).flush([]);
    service.getCategoriesWithSkills().subscribe();
    http.expectNone(`${catUrl}/with_skills/`);
  });

  it('createCategory should POST', () => {
    service.createCategory({ name: 'AI' }).subscribe();
    const req = http.expectOne(`${catUrl}/`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, name: 'AI' });
  });

  it('deleteCategory should DELETE', () => {
    service.deleteCategory(1).subscribe();
    expect(http.expectOne(`${catUrl}/1/`).request.method).toBe('DELETE');
  });

  it('getSkills should handle array response', () => {
    service.getSkills().subscribe(s => expect(s.length).toBe(2));
    http.expectOne(`${skillUrl}/`).flush([{ id: 1 }, { id: 2 }]);
  });

  it('createSkill should POST', () => {
    service.createSkill({ name: 'Python' }).subscribe();
    expect(http.expectOne(`${skillUrl}/`).request.method).toBe('POST');
  });

  it('archiveCategory should POST', () => {
    service.archiveCategory(1).subscribe();
    expect(http.expectOne(`${catUrl}/1/archive/`).request.method).toBe('POST');
  });

  it('restoreSkill should POST', () => {
    service.restoreSkill(5).subscribe();
    expect(http.expectOne(`${skillUrl}/5/restore/`).request.method).toBe('POST');
  });
});
