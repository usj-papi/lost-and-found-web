import { Service, signal } from '@angular/core';

export type ToastType = 'error' | 'success' | 'info';

export type Toast = {
  id: number;
  type: ToastType;
  message: string;
};

const TOAST_DURATION_MS = 5000;

@Service()
export class ToastService {
  private readonly toastList = signal<Toast[]>([]);
  private nextId = 1;

  public readonly toasts = this.toastList.asReadonly();

  public show(message: string, type: ToastType = 'info'): void {
    const toast: Toast = { id: this.nextId++, type, message };

    this.toastList.update((toasts) => [...toasts, toast]);

    setTimeout(() => this.dismiss(toast.id), TOAST_DURATION_MS);
  }

  public error(message: string): void {
    this.show(message, 'error');
  }

  public success(message: string): void {
    this.show(message, 'success');
  }

  public dismiss(id: number): void {
    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}
