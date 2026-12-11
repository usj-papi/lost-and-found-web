import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LostObjectRepository } from '../../../contexts/lost-object/domain/lost-object.contract.repository';
import { LostObjectHttpRepository } from '../../../contexts/lost-object/infrastructure/lost-object.http.repository';
import { environment } from '../../../environment';
import { errorsInterceptor } from '../../interceptors/errors.interceptor';
import { AuthService } from '../../services/auth/auth.service';
import { LostObjectsDetail } from './lost-objects-detail';

const URL = `${environment.apiUrl}/lost-objects/abc`;
const LOST_OBJECT = {
  id: 'abc',
  name: 'Blue umbrella',
  description: 'Folding umbrella\nwith a wooden handle',
  location: 'Library',
  status: 'stored',
};

describe('LostObjectsDetail', () => {
  let fixture: ComponentFixture<LostObjectsDetail>;
  let httpTesting: HttpTestingController;
  const isAdmin = signal(false);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LostObjectsDetail],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorsInterceptor])),
        provideHttpClientTesting(),
        { provide: LostObjectRepository, useClass: LostObjectHttpRepository },
        {
          provide: AuthService,
          useValue: { isAdmin, refresh: () => Promise.reject(new Error('no')) },
        },
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LostObjectsDetail);
    fixture.componentRef.setInput('id', 'abc');
    fixture.detectChanges();
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;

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

  it('shows a skeleton while loading', () => {
    expect(element().querySelector('[aria-busy="true"] app-skeleton')).not.toBeNull();
    httpTesting.expectOne(URL).flush(LOST_OBJECT);
  });

  it('shows the lost object once loaded', async () => {
    await respond(LOST_OBJECT);

    expect(element().querySelector('h1')?.textContent).toContain('Blue umbrella');
    expect(element().querySelector('.description')?.textContent).toContain('wooden handle');
    expect(element().textContent).toContain('Library');
    expect(element().textContent).toContain('Stored');
  });

  it('shows the Edit button to an admin', async () => {
    isAdmin.set(true);
    await respond(LOST_OBJECT);

    const edit = element().querySelector('a[href="/lost-objects/abc/edit"]');
    expect(edit?.textContent).toContain('Edit');
  });

  it('hides the Edit button from other users', async () => {
    isAdmin.set(false);
    await respond(LOST_OBJECT);

    expect(element().querySelector('a[href="/lost-objects/abc/edit"]')).toBeNull();
  });

  it('shows a not found message on a 404', async () => {
    await respond({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });

    expect(element().textContent).toContain('This lost object does not exist');
  });
});
