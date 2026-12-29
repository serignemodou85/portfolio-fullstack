import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';
import { environment } from '../../../environments/environment';

describe('DashboardService', () => {
  let service: DashboardService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(DashboardService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getStats should GET dashboard stats', () => {
    const mock = { totalProjects: 5, completedProjects: 3, inProgressProjects: 2, totalViews: 100, totalArticles: 10 };
    service.getStats().subscribe(stats => {
      expect(stats.totalProjects).toBe(5);
    });
    http.expectOne(`${environment.apiUrl}/dashboard/stats/`).flush(mock);
  });
});
