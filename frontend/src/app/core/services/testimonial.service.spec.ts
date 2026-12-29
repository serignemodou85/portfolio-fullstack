import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestimonialService } from './testimonial.service';
import { environment } from '../../../environments/environment';

describe('TestimonialService', () => {
  let service: TestimonialService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/testimonials/`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TestimonialService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('list should return items from array response', () => {
    service.list().subscribe(items => expect(items.length).toBe(1));
    http.expectOne(req => req.url === url).flush([{ id: 1 }]);
  });

  it('list should return items from paginated response', () => {
    service.list().subscribe(items => expect(items.length).toBe(1));
    http.expectOne(req => req.url === url).flush({ results: [{ id: 1 }] });
  });

  it('create should POST FormData', () => {
    service.create(new FormData()).subscribe();
    expect(http.expectOne(url).request.method).toBe('POST');
  });

  it('update should PATCH', () => {
    service.update(1, { is_published: true }).subscribe();
    expect(http.expectOne(`${url}1/`).request.method).toBe('PATCH');
  });

  it('remove should DELETE', () => {
    service.remove(1).subscribe();
    expect(http.expectOne(`${url}1/`).request.method).toBe('DELETE');
  });

  it('archive should POST', () => {
    service.archive(1).subscribe();
    expect(http.expectOne(`${url}1/archive/`).request.method).toBe('POST');
  });

  it('restore should POST', () => {
    service.restore(1).subscribe();
    expect(http.expectOne(`${url}1/restore/`).request.method).toBe('POST');
  });

  it('githubRepos should GET', () => {
    service.githubRepos().subscribe();
    http.expectOne(`${environment.apiUrl}/github/repos/`).flush({ username: 'x', repos: [] });
  });
});
