import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiError } from '../../contexts/shared/domain/errors/api.error';
import { AuthService } from '../services/auth/auth.service';
import { ToastService } from '../services/toast/toast.service';
import { errorsInterceptor } from './errors.interceptor';

describe('errorsInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let toastService: ToastService;
  const authServiceStub = { refresh: vi.fn<() => Promise<string>>() };

  beforeEach(() => {
    authServiceStub.refresh.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceStub },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService);
  });

  afterEach(() => httpTesting.verify());

  it('translates a 403 into ApiError with the server message and shows one toast', async () => {
    const request = firstValueFrom(http.get('/lost-objects'));

    httpTesting
      .expectOne('/lost-objects')
      .flush({ message: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });

    const error = await request.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(403);
    expect((error as ApiError).message).toBe('Forbidden');
    expect(toastService.toasts()).toEqual([{ id: 1, type: 'error', message: 'Forbidden' }]);
  });

  it('uses a fallback message when the server cannot be reached', async () => {
    const request = firstValueFrom(http.get('/lost-objects'));

    httpTesting.expectOne('/lost-objects').error(new ProgressEvent('error'), { status: 0 });

    const error = (await request.catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(0);
    expect(error.message).toBe('Cannot reach the server');
    expect(toastService.toasts().length).toBe(1);
  });

  it('shows a single toast when the token refresh fails', async () => {
    authServiceStub.refresh.mockRejectedValue(new Error('No refresh token available'));
    const request = firstValueFrom(http.post('/lost-objects', {}));

    httpTesting.expectOne('/lost-objects').flush(null, { status: 401, statusText: 'Unauthorized' });

    const error = (await request.catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(401);
    expect(error.message).toBe('Your session has expired');
    expect(toastService.toasts().length).toBe(1);
  });

  it('retries with the new token after a successful refresh', async () => {
    authServiceStub.refresh.mockResolvedValue('new-token');
    const request = firstValueFrom(http.get('/lost-objects'));

    httpTesting.expectOne('/lost-objects').flush(null, { status: 401, statusText: 'Unauthorized' });
    await Promise.resolve();

    const retry = httpTesting.expectOne('/lost-objects');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new-token');
    retry.flush([]);

    await expect(request).resolves.toEqual([]);
    expect(toastService.toasts().length).toBe(0);
  });

  it('does not try to refresh when the login itself fails', async () => {
    const request = firstValueFrom(http.post('/auth/login', {}));

    httpTesting
      .expectOne('/auth/login')
      .flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

    const error = (await request.catch((e: unknown) => e)) as ApiError;
    expect(error.message).toBe('Invalid credentials');
    expect(authServiceStub.refresh).not.toHaveBeenCalled();
    expect(toastService.toasts().length).toBe(1);
  });
});
