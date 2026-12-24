import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start unauthenticated', () => {
    expect(service.isAuthenticated()).toBeFalsy();
    expect(service.getAccessToken()).toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('login should set access token and fetch user on success', () => {
    const mockLoginRes = { access: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjk5OTk5OTk5OTl9.K' };

    service.login({ username: 'admin', password: 'pass' }).subscribe();
    const loginReq = httpMock.expectOne(`${environment.authUrl}/login/`);
    expect(loginReq.request.method).toBe('POST');
    loginReq.flush(mockLoginRes);

    expect(service.getAccessToken()).toBe(mockLoginRes.access);

    const userReq = httpMock.expectOne(`${environment.apiUrl}/users/me/`);
    userReq.flush({ id: 1, username: 'admin', email: 'a@b.com' });
    expect(service.currentUser()?.username).toBe('admin');
  });

  it('login with MFA challenge should NOT set access token', () => {
    service.login({ username: 'admin', password: 'pass' }).subscribe();
    const loginReq = httpMock.expectOne(`${environment.authUrl}/login/`);
    loginReq.flush({ mfa_required: true, mfa_token: 'tok123' });

    expect(service.getAccessToken()).toBeNull();
  });

  it('logout should clear session', () => {
    service.logout();
    const logoutReq = httpMock.expectOne(`${environment.authUrl}/logout/`);
    logoutReq.flush({});

    expect(service.isAuthenticated()).toBeFalsy();
    expect(service.currentUser()).toBeNull();
  });

  it('refreshToken should deduplicate concurrent calls', () => {
    service.refreshToken().subscribe();
    service.refreshToken().subscribe();

    const reqs = httpMock.match(`${environment.authUrl}/refresh/`);
    expect(reqs.length).toBe(1);
    reqs[0].flush({ access: 'new-token' });

    expect(service.getAccessToken()).toBe('new-token');
  });
});
