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
import { UserEdit } from './user-edit';

const URL = `${environment.apiUrl}/users/abc`;
const USER = {
  id: 'abc',
  username: 'bob',
  name: 'Bob Jones',
  email: 'bob@example.com',
  role: 'visitor',
  created_at: '2026-02-20T09:00:00.000Z',
};

describe('UserEdit', () => {
  let fixture: ComponentFixture<UserEdit>;
  let httpTesting: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  // The id of the logged in admin; 'abc' means "editing yourself"
  let loggedInId = 'admin-1';

  function setup() {
    TestBed.configureTestingModule({
      imports: [UserEdit],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: UserRepository, useClass: UserHttpRepository },
        {
          provide: AuthService,
          useValue: {
            getUser: () => ({ id: loggedInId, username: 'admin', role: 'admin' }),
            refresh: () => Promise.reject(new Error('no')),
          },
        },
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(UserEdit);
    fixture.componentRef.setInput('id', 'abc');
    fixture.detectChanges();
  }

  beforeEach(() => {
    loggedInId = 'admin-1';
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  // The inputs in the order of the form: name, username, email, new password
  const inputs = () => element().querySelectorAll<HTMLInputElement>('app-text-input input');

  // Let pending promises (.then of the use case, submit()) run, then render the result
  async function settle() {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  async function loadUser() {
    httpTesting.expectOne(URL).flush(USER);
    await settle();
  }

  function type(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function submitForm() {
    element().querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  async function expectPatch(body: object) {
    const patch = httpTesting.expectOne({ method: 'PATCH', url: URL });
    expect(patch.request.body).toEqual(body);
    patch.flush({ ...USER, ...body });
    await settle();
  }

  it('shows a loading state first', () => {
    setup();

    expect(element().querySelector('[aria-busy="true"] app-skeleton')).not.toBeNull();
    httpTesting.expectOne(URL).flush(USER);
  });

  it('fills the form with the loaded user and a blank password', async () => {
    setup();
    await loadUser();

    expect(inputs()[0].value).toBe('Bob Jones');
    expect(inputs()[1].value).toBe('bob');
    expect(inputs()[2].value).toBe('bob@example.com');
    expect(inputs()[3].value).toBe('');
    expect(element().querySelector('select')!.value).toBe('visitor');
  });

  it('sends only the changed fields and goes back to the list', async () => {
    setup();
    await loadUser();

    type(inputs()[0], 'Robert Jones');
    const role = element().querySelector('select')!;
    role.value = 'admin';
    role.dispatchEvent(new Event('change'));
    await submitForm();

    // No password: it was left blank
    await expectPatch({ name: 'Robert Jones', role: 'admin' });

    expect(TestBed.inject(ToastService).toasts()).toEqual([
      expect.objectContaining({ type: 'success', message: 'Changes saved' }),
    ]);
    expect(navigate).toHaveBeenCalledWith(['/users']);
  });

  it('sends the new password when one is typed', async () => {
    setup();
    await loadUser();

    type(inputs()[3], 'new-secret');
    await submitForm();

    await expectPatch({ password: 'new-secret' });
  });

  it('does not call the API when nothing changed', async () => {
    setup();
    await loadUser();

    await submitForm();

    httpTesting.expectNone({ method: 'PATCH', url: URL });
    expect(TestBed.inject(ToastService).toasts()).toEqual([
      expect.objectContaining({ type: 'info', message: 'No changes to save' }),
    ]);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not send anything when the email is not valid', async () => {
    setup();
    await loadUser();

    type(inputs()[2], 'not-an-email');
    await submitForm();
    fixture.detectChanges();

    httpTesting.expectNone({ method: 'PATCH', url: URL });
    expect(element().textContent).toContain('Enter a valid email');
  });

  it('hides the role and never sends it when editing yourself', async () => {
    loggedInId = 'abc';
    setup();
    await loadUser();

    expect(element().querySelector('select')).toBeNull();
    expect(element().textContent).toContain('You cannot change your own role.');

    type(inputs()[1], 'bobby');
    await submitForm();

    await expectPatch({ username: 'bobby' });
  });

  it('shows a not found message on a 404', async () => {
    setup();
    httpTesting
      .expectOne(URL)
      .flush({ message: 'User not found' }, { status: 404, statusText: 'Not Found' });
    await settle();

    expect(element().textContent).toContain('This user does not exist');
    expect(element().querySelector('form')).toBeNull();
  });

  it('shows an error with a Try again button that loads again', async () => {
    setup();
    httpTesting.expectOne(URL).flush({ message: 'Boom' }, { status: 500, statusText: 'Error' });
    await settle();

    expect(element().textContent).toContain('Could not load the user.');

    const tryAgain = [...element().querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Try again'),
    )!;
    tryAgain.click();
    fixture.detectChanges();
    await loadUser();

    expect(element().querySelector('form')).not.toBeNull();
  });
});
