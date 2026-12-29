import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HomeService } from './home.service';
import { environment } from '../../../environments/environment';

describe('HomeService', () => {
  let service: HomeService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(HomeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getHomePayload should GET and cache', () => {
    service.getHomePayload().subscribe();
    http.expectOne(`${environment.apiUrl}/home/`).flush({ projects: [], articles: [] });
    service.getHomePayload().subscribe();
    http.expectNone(`${environment.apiUrl}/home/`);
  });
});
