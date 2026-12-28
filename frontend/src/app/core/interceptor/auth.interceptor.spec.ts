import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../service/auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    authService.saveToken('abc');
  });

  afterEach(() => server.verify());

  it('adds the bearer token', () => {
    http.get('/api/students').subscribe();
    const request = server.expectOne('/api/students');
    expect(request.request.headers.get('Authorization')).toBe('Bearer abc');
    request.flush([]);
  });

  it('logs out and redirects on 401', () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.get('/api/students').subscribe({ error: () => {} });
    server.expectOne('/api/students').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(authService.isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalled();
  });

  it('leaves a wrong password on the login page', () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate');
    http.post('/api/login', {}).subscribe({ error: () => {} });
    server.expectOne('/api/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(navigate).not.toHaveBeenCalled();
  });
});
