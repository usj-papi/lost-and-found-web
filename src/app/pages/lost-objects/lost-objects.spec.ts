import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LostObjectRepository } from '../../../contexts/lost-object/domain/lost-object.contract.repository';
import { LostObjectHttpRepository } from '../../../contexts/lost-object/infrastructure/lost-object.http.repository';
import { environment } from '../../../environment';
import { errorsInterceptor } from '../../interceptors/errors.interceptor';
import { AuthService } from '../../services/auth/auth.service';
import { LostObjects } from './lost-objects';

const URL = `${environment.apiUrl}/lost-objects`;
const LOST_OBJECTS = [
  { id: '1', name: 'Blue umbrella', description: 'Folding', location: 'Library', status: 'stored' },
  {
    id: '2',
    name: 'Black wallet',
    description: 'Leather',
    location: 'Cafeteria',
    status: 'returned',
  },
  { id: '3', name: 'Red scarf', description: 'Wool', location: 'Library', status: 'returned' },
];

describe('LostObjects', () => {
  let fixture: ComponentFixture<LostObjects>;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LostObjects],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: LostObjectRepository, useClass: LostObjectHttpRepository },
        // Only needed by the interceptor when a request answers 401
        { provide: AuthService, useValue: { refresh: () => Promise.reject(new Error('no')) } },
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LostObjects);
    fixture.detectChanges();
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  const rowNames = () =>
    [...element().querySelectorAll('.name-link')].map((link) => link.textContent?.trim());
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

  it('shows skeleton rows while loading', () => {
    expect(element().querySelector('dz-table')!.getAttribute('aria-busy')).toBe('true');
    expect(element().querySelectorAll('app-skeleton').length).toBeGreaterThan(0);
    httpTesting.expectOne(URL).flush(LOST_OBJECTS);
  });

  it('shows one row per lost object with a link to its detail', async () => {
    await respond(LOST_OBJECTS);

    expect(element().querySelector('app-skeleton')).toBeNull();
    expect(rowNames()).toEqual(['Blue umbrella', 'Black wallet', 'Red scarf']);
    expect(element().querySelector('.name-link')!.getAttribute('href')).toBe('/lost-objects/1');
    expect(element().querySelector('dz-table')!.getAttribute('aria-busy')).toBe('false');
    expect(element().textContent).toContain('3 lost objects');
  });

  it('filters the rows with the search box', async () => {
    await respond(LOST_OBJECTS);

    const search = element().querySelector('input[type="search"]') as HTMLInputElement;
    search.value = 'LIBRARY';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(rowNames()).toEqual(['Blue umbrella', 'Red scarf']);
    expect(element().textContent).toContain('2 of 3 lost objects');
  });

  it('filters the rows by status', async () => {
    await respond(LOST_OBJECTS);

    button('Returned').click();
    fixture.detectChanges();

    expect(rowNames()).toEqual(['Black wallet', 'Red scarf']);
    expect(button('Returned').getAttribute('aria-pressed')).toBe('true');
  });

  it('offers to clear the filters when nothing matches', async () => {
    await respond(LOST_OBJECTS);

    const search = element().querySelector('input[type="search"]') as HTMLInputElement;
    search.value = 'nothing like this';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element().textContent).toContain('No lost objects match your search.');

    button('Clear filters').click();
    fixture.detectChanges();
    expect(rowNames().length).toBe(3);
  });

  it('keeps the rows on screen while refreshing', async () => {
    await respond(LOST_OBJECTS);

    button('Refresh').click();
    fixture.detectChanges();

    expect(element().querySelector('app-skeleton')).toBeNull();
    expect(rowNames().length).toBe(3);
    expect(element().textContent).toContain('Refreshing…');
    await respond(LOST_OBJECTS);
  });

  it('says so when the API has no lost objects', async () => {
    await respond([]);

    expect(element().textContent).toContain('No lost objects yet.');
  });

  it('shows an error with a Try again button that loads again', async () => {
    await respond({ message: 'Boom' }, { status: 500, statusText: 'Server Error' });

    expect(element().textContent).toContain('Could not load the lost objects.');

    button('Try again').click();
    fixture.detectChanges();
    await respond(LOST_OBJECTS);

    expect(rowNames().length).toBe(3);
  });
});
