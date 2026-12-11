import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LostObjectRepository } from '../../../contexts/lost-object/domain/lost-object.contract.repository';
import { LostObjectHttpRepository } from '../../../contexts/lost-object/infrastructure/lost-object.http.repository';
import { User } from '../../../contexts/users/domain/entities/user.entity';
import { environment } from '../../../environment';
import { errorsInterceptor } from '../../interceptors/errors.interceptor';
import { AuthService } from '../../services/auth/auth.service';
import { Home } from './home';

const URL = `${environment.apiUrl}/lost-objects`;

function lostObject(id: number, status: 'stored' | 'returned') {
  return { id: `${id}`, name: `Object ${id}`, description: '', location: 'Library', status };
}

// 6 stored and 2 returned: 8 in total, 25% returned
const LOST_OBJECTS = [
  lostObject(1, 'stored'),
  lostObject(2, 'returned'),
  lostObject(3, 'stored'),
  lostObject(4, 'stored'),
  lostObject(5, 'returned'),
  lostObject(6, 'stored'),
  lostObject(7, 'stored'),
  lostObject(8, 'stored'),
];

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let httpTesting: HttpTestingController;
  const isAuthenticated = signal(false);
  let user: User | undefined;

  function setup() {
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: LostObjectRepository, useClass: LostObjectHttpRepository },
        {
          provide: AuthService,
          useValue: {
            isAuthenticated,
            getUser: () => user,
            refresh: () => Promise.reject(new Error('no')),
          },
        },
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
  }

  beforeEach(() => {
    isAuthenticated.set(false);
    user = undefined;
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  const cardValues = () =>
    [...element().querySelectorAll('app-highlight-card .value')].map((value) =>
      value.textContent?.trim(),
    );
  const waitingNames = () =>
    [...element().querySelectorAll('.waiting-list .name-link')].map((link) =>
      link.textContent?.trim(),
    );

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

  it('greets a guest', async () => {
    setup();
    await respond([]);

    expect(element().querySelector('h1')?.textContent).toBe('Welcome');
  });

  it('greets a logged in user by name', async () => {
    isAuthenticated.set(true);
    user = { id: '1', username: 'ana', name: 'Ana', role: 'admin' };
    setup();
    await respond([]);

    expect(element().querySelector('h1')?.textContent).toBe('Welcome back, Ana');
  });

  it('greets by username when the user has no name', async () => {
    isAuthenticated.set(true);
    user = { id: '1', username: 'ana', role: 'admin' };
    setup();
    await respond([]);

    expect(element().querySelector('h1')?.textContent).toBe('Welcome back, ana');
  });

  it('shows skeletons while loading', () => {
    setup();

    expect(element().querySelector('.cards')!.getAttribute('aria-busy')).toBe('true');
    expect(element().querySelectorAll('app-highlight-card app-skeleton').length).toBe(4);
    expect(element().querySelector('.waiting-list app-skeleton')).not.toBeNull();
    httpTesting.expectOne(URL).flush(LOST_OBJECTS);
  });

  it('shows the totals and the return rate', async () => {
    setup();
    await respond(LOST_OBJECTS);

    expect(element().querySelector('app-skeleton')).toBeNull();
    expect(cardValues()).toEqual(['8', '6', '2', '25%']);
  });

  it('lists the first 5 stored objects with a link to their detail', async () => {
    setup();
    await respond(LOST_OBJECTS);

    expect(waitingNames()).toEqual(['Object 1', 'Object 3', 'Object 4', 'Object 6', 'Object 7']);
    const firstLink = element().querySelector('.waiting-list .name-link');
    expect(firstLink?.getAttribute('href')).toBe('/lost-objects/1');
    expect(element().querySelector('a[href="/lost-objects"]')?.textContent).toContain(
      'View all lost objects',
    );
  });

  it('says so when nothing is waiting and shows a dash as return rate with no objects', async () => {
    setup();
    await respond([]);

    expect(cardValues()).toEqual(['0', '0', '0', '—']);
    expect(element().textContent).toContain('Nothing waiting: every object has been returned.');
  });

  it('shows an error with a Try again button that loads again', async () => {
    setup();
    await respond({ message: 'Boom' }, { status: 500, statusText: 'Server Error' });

    expect(element().textContent).toContain('Could not load the lost objects.');
    expect(element().querySelector('app-highlight-card')).toBeNull();

    const tryAgain = [...element().querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Try again',
    )!;
    tryAgain.click();
    fixture.detectChanges();
    await respond(LOST_OBJECTS);

    expect(cardValues()).toEqual(['8', '6', '2', '25%']);
  });
});
