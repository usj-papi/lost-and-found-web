import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserRepository } from '../../../contexts/users/domain/user.contract.repository';
import { UserHttpRepository } from '../../../contexts/users/infrastructure/user.http.repository';
import { environment } from '../../../environment';
import { errorsInterceptor } from '../../interceptors/errors.interceptor';
import { AuthService } from '../../services/auth/auth.service';
import { Users } from './users';

const URL = `${environment.apiUrl}/users`;
const USERS = [
  {
    id: '1',
    username: 'ana',
    name: 'Ana López',
    email: 'ana@example.com',
    role: 'admin',
    created_at: '2026-01-10T09:00:00.000Z',
  },
  {
    id: '2',
    username: 'bob',
    name: 'Bob Jones',
    email: 'bob@example.com',
    role: 'visitor',
    created_at: '2026-02-20T09:00:00.000Z',
  },
  // An old account without email
  {
    id: '3',
    username: 'carla',
    name: 'Carla Ruiz',
    email: null,
    role: 'visitor',
    created_at: '2026-03-05T09:00:00.000Z',
  },
];

describe('Users', () => {
  let fixture: ComponentFixture<Users>;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Users],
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
    fixture = TestBed.createComponent(Users);
    fixture.detectChanges();
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  const rowNames = () =>
    [...element().querySelectorAll('.name')].map((name) => name.textContent?.trim());
  const button = (text: string) =>
    [...element().querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!;

  // Let the .then() of the use case run, then render the result
  async function settle() {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  async function respond(body: object, options?: { status: number; statusText: string }) {
    httpTesting.expectOne(URL).flush(body, options);
    await settle();
  }

  function search(text: string) {
    const input = element().querySelector('input[type="search"]') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('shows skeleton rows while loading', () => {
    expect(element().querySelector('dz-table')!.getAttribute('aria-busy')).toBe('true');
    expect(element().querySelectorAll('dz-table-row').length).toBe(5);
    expect(element().querySelectorAll('app-skeleton').length).toBeGreaterThan(0);
    httpTesting.expectOne(URL).flush(USERS);
  });

  it('shows one row per user with role, email and an Edit link', async () => {
    await respond(USERS);

    expect(element().querySelector('app-skeleton')).toBeNull();
    expect(rowNames()).toEqual(['Ana López', 'Bob Jones', 'Carla Ruiz']);
    expect(element().textContent).toContain('@ana');
    expect(element().textContent).toContain('bob@example.com');
    expect(element().querySelectorAll('app-role-badge').length).toBe(3);
    expect(element().textContent).toContain('3 users');

    const edit = element().querySelector('a[aria-label="Edit ana"]');
    expect(edit?.getAttribute('href')).toBe('/users/1/edit');
  });

  it('has a link to create a new user', async () => {
    await respond(USERS);

    const newUser = element().querySelector('a[href="/users/new"]');
    expect(newUser?.textContent).toContain('New user');
  });

  it('filters the rows by name, username or email', async () => {
    await respond(USERS);

    search('BOB@');
    expect(rowNames()).toEqual(['Bob Jones']);
    expect(element().textContent).toContain('1 of 3 users');

    search('carla');
    expect(rowNames()).toEqual(['Carla Ruiz']);
  });

  it('filters the rows by role', async () => {
    await respond(USERS);

    button('Visitors').click();
    fixture.detectChanges();

    expect(rowNames()).toEqual(['Bob Jones', 'Carla Ruiz']);
    expect(button('Visitors').getAttribute('aria-pressed')).toBe('true');

    button('Admins').click();
    fixture.detectChanges();
    expect(rowNames()).toEqual(['Ana López']);
  });

  it('offers to clear the filters when nothing matches', async () => {
    await respond(USERS);

    search('nobody like this');
    expect(element().textContent).toContain('No users match your search.');

    button('Clear filters').click();
    fixture.detectChanges();
    expect(rowNames().length).toBe(3);
  });

  it('keeps the rows on screen while refreshing', async () => {
    await respond(USERS);

    button('Refresh').click();
    fixture.detectChanges();

    expect(element().querySelector('app-skeleton')).toBeNull();
    expect(rowNames().length).toBe(3);
    expect(element().textContent).toContain('Refreshing…');
    await respond(USERS);
  });

  it('says so when there are no users', async () => {
    await respond([]);

    expect(element().textContent).toContain('No users yet.');
  });

  it('shows an error with a Try again button that loads again', async () => {
    await respond({ message: 'Boom' }, { status: 500, statusText: 'Server Error' });

    expect(element().textContent).toContain('Could not load the users.');

    button('Try again').click();
    fixture.detectChanges();
    await respond(USERS);

    expect(rowNames().length).toBe(3);
  });
});
