import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { GithubService } from './github.service';
import { environment } from '../../../environments/environment';

describe('GithubService', () => {
  let service: GithubService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(GithubService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getRepos should GET github repos', () => {
    service.getRepos().subscribe(res => {
      expect(res.username).toBe('test');
      expect(res.repos.length).toBe(0);
    });
    http.expectOne(`${environment.apiUrl}/github/repos/`).flush({ username: 'test', repos: [] });
  });
});
