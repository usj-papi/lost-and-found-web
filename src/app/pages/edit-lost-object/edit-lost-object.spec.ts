import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LostObjectRepository } from '../../../contexts/lost-object/domain/lost-object.contract.repository';
import { LostObjectHttpRepository } from '../../../contexts/lost-object/infrastructure/lost-object.http.repository';
import { environment } from '../../../environment';
import { errorsInterceptor } from '../../interceptors/errors.interceptor';
import { AuthService } from '../../services/auth/auth.service';
import { ToastService } from '../../services/toast/toast.service';
import { EditLostObject } from './edit-lost-object';

const URL = `${environment.apiUrl}/lost-objects/abc`;
const LOST_OBJECT = {
  id: 'abc',
  name: 'Blue umbrella',
  description: 'Folding umbrella',
  location: 'Library',
  status: 'stored',
};

describe('EditLostObject', () => {
  let fixture: ComponentFixture<EditLostObject>;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EditLostObject],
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
    fixture = TestBed.createComponent(EditLostObject);
    fixture.componentRef.setInput('id', 'abc');
    fixture.detectChanges();
  });

  afterEach(() => httpTesting.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  const nameInput = () => element().querySelector('app-text-input input') as HTMLInputElement;

  // Let pending promises (.then of the use case, submit()) run, then render the result
  async function settle() {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  async function loadLostObject() {
    httpTesting.expectOne(URL).flush(LOST_OBJECT);
    await settle();
  }

  async function submitForm() {
    element().querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  it('shows a loading state first', () => {
    expect(element().querySelector('[aria-busy="true"] app-skeleton')).not.toBeNull();
    httpTesting.expectOne(URL).flush(LOST_OBJECT);
  });

  it('fills the form with the loaded lost object', async () => {
    await loadLostObject();

    const inputs = element().querySelectorAll<HTMLInputElement>('app-text-input input');
    expect(inputs[0].value).toBe('Blue umbrella');
    expect(element().querySelector('textarea')!.value).toBe('Folding umbrella');
    expect(inputs[1].value).toBe('Library');
    expect(element().querySelector('select')!.value).toBe('stored');
  });

  it('saves the changes with a PUT and goes back to the detail', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await loadLostObject();

    const select = element().querySelector('select')!;
    select.value = 'returned';
    select.dispatchEvent(new Event('change'));
    await submitForm();

    const put = httpTesting.expectOne({ method: 'PUT', url: URL });
    expect(put.request.body).toEqual({
      name: 'Blue umbrella',
      description: 'Folding umbrella',
      location: 'Library',
      status: 'returned',
    });
    put.flush({ ...LOST_OBJECT, status: 'returned' });
    await settle();

    expect(TestBed.inject(ToastService).toasts()).toEqual([
      expect.objectContaining({ type: 'success', message: 'Changes saved' }),
    ]);
    expect(navigate).toHaveBeenCalledWith(['/lost-objects', 'abc']);
  });

  it('does not send anything when the name is empty', async () => {
    await loadLostObject();

    nameInput().value = '';
    nameInput().dispatchEvent(new Event('input'));
    await submitForm();
    fixture.detectChanges();

    httpTesting.expectNone({ method: 'PUT', url: URL });
    expect(element().textContent).toContain('Name is required');
  });

  it('shows a not found message on a 404', async () => {
    httpTesting
      .expectOne(URL)
      .flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });
    await settle();

    expect(element().textContent).toContain('This lost object does not exist');
    expect(element().querySelector('form')).toBeNull();
  });
});
