import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { UserRepository } from '../../contexts/users/domain/user.contract.repository';
import { UserHttpRepository } from '../../contexts/users/infrastructure/user.http.repository';
import { environment } from '../../environment';
import { ApiError } from '../../contexts/shared/domain/errors/api.error';
import { ToastService } from '../services/toast/toast.service';
import { errorsInterceptor } from './errors.interceptor';

// Uses the real AuthService: the /auth/refresh request also goes through the interceptor
describe('errorsInterceptor with a real refresh request', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('refreshToken', 'old-refresh-token');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: UserRepository, useClass: UserHttpRepository },
      ],
    });
  });

  afterEach(() => localStorage.clear());

  it('shows exactly one toast when /auth/refresh answers 401', async () => {
    const http = TestBed.inject(HttpClient);
    const httpTesting = TestBed.inject(HttpTestingController);
    const toastService = TestBed.inject(ToastService);

    const request = firstValueFrom(http.post('/lost-objects', {}));
    httpTesting.expectOne('/lost-objects').flush(null, { status: 401, statusText: 'Unauthorized' });

    httpTesting
      .expectOne(`${environment.apiUrl}/auth/refresh`)
      .flush({ message: 'Invalid refresh token' }, { status: 401, statusText: 'Unauthorized' });

    const error = (await request.catch((e: unknown) => e)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Your session has expired');
    expect(toastService.toasts().length).toBe(1);
    httpTesting.verify();
  });
});
