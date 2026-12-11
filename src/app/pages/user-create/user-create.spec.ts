import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { UserRepository } from '../../../contexts/users/domain/user.contract.repository';
import { UserHttpRepository } from '../../../contexts/users/infrastructure/user.http.repository';
import { environment } from '../../../environment';
import { errorsInterceptor } from '../../interceptors/errors.interceptor';
import { AuthService } from '../../services/auth/auth.service';
import { ToastService } from '../../services/toast/toast.service';
import { UserCreate } from './user-create';

const URL = `${environment.apiUrl}/users`;

describe('UserCreate', () => {
  let fixture: ComponentFixture<UserCreate>;
  let httpTesting: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UserCreate],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: UserRepository, useClass: UserHttpRepository },
        // Only needed by the interceptor when a request answers 401
        { provide: AuthService, useValue: { refresh: () => Promise.reject(new Error('no')) } },
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(UserCreate);
    fixture.detectChanges();
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;

  // Let pending promises (submit(), the use case) run, then render the result
  async function settle() {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  // The inputs in the order of the form: name, username, email, password
  function fillForm() {
    const values = ['Bob Jones', 'bob', 'bob@example.com', 'secret'];
    const inputs = element().querySelectorAll<HTMLInputElement>('app-text-input input');
    inputs.forEach((input, index) => {
      input.value = values[index];
      input.dispatchEvent(new Event('input'));
    });

    const role = element().querySelector('select')!;
    role.value = 'admin';
    role.dispatchEvent(new Event('change'));
  }

  async function submitForm() {
    element().querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  it('starts with the Visitor role selected', () => {
    expect(element().querySelector('select')!.value).toBe('visitor');
  });

  it('shows the errors and sends nothing when the form is empty', async () => {
    await submitForm();
    fixture.detectChanges();

    httpTesting.expectNone(URL);
    expect(element().textContent).toContain('Name is required');
    expect(element().textContent).toContain('Username is required');
    expect(element().textContent).toContain('Email is required');
    expect(element().textContent).toContain('Password is required');
  });

  it('creates the user with a POST and goes back to the list', async () => {
    fillForm();
    await submitForm();

    const post = httpTesting.expectOne({ method: 'POST', url: URL });
    expect(post.request.body).toEqual({
      username: 'bob',
      password: 'secret',
      name: 'Bob Jones',
      email: 'bob@example.com',
      role: 'admin',
    });
    post.flush({
      id: '2',
      username: 'bob',
      name: 'Bob Jones',
      email: 'bob@example.com',
      role: 'admin',
      created_at: '2026-02-20T09:00:00.000Z',
    });
    await settle();

    expect(TestBed.inject(ToastService).toasts()).toEqual([
      expect.objectContaining({ type: 'success', message: 'User created' }),
    ]);
    expect(navigate).toHaveBeenCalledWith(['/users']);
  });

  it('stays on the page when the username already exists', async () => {
    fillForm();
    await submitForm();

    httpTesting
      .expectOne({ method: 'POST', url: URL })
      .flush({ message: 'Username already exists' }, { status: 409, statusText: 'Conflict' });
    await settle();

    expect(navigate).not.toHaveBeenCalled();
    expect(TestBed.inject(ToastService).toasts()).toEqual([
      expect.objectContaining({ type: 'error', message: 'Username already exists' }),
    ]);
    const submitButton = element().querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(submitButton.disabled).toBe(false);
  });
});
