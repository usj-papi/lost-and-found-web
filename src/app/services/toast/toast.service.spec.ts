import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('adds a toast and removes it after 5 seconds', () => {
    service.success('Saved');
    expect(service.toasts()).toEqual([{ id: 1, type: 'success', message: 'Saved' }]);

    vi.advanceTimersByTime(5000);
    expect(service.toasts()).toEqual([]);
  });

  it('dismisses a toast by id', () => {
    service.error('First');
    service.error('Second');

    service.dismiss(1);
    expect(service.toasts().map((toast) => toast.message)).toEqual(['Second']);
  });
});
