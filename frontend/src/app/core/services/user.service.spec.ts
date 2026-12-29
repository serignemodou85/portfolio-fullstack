import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { environment } from '../../../environments/environment';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/users`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getPublicProfile should GET and cache', () => {
    service.getPublicProfile().subscribe();
    http.expectOne(`${url}/public_profile/`).flush({ id: 1, username: 'admin' });
    service.getPublicProfile().subscribe();
    http.expectNone(`${url}/public_profile/`);
  });

  it('getMe should GET', () => {
    service.getMe().subscribe();
    expect(http.expectOne(`${url}/me/`).request.method).toBe('GET');
  });

  it('updateMe should PATCH and update cache', () => {
    const fd = new FormData();
    service.updateMe(fd).subscribe();
    const req = http.expectOne(`${url}/me/`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 1, username: 'admin' });
  });
});
