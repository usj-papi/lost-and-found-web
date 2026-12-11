import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { ToastService } from '../services/toast/toast.service';
import { adminGuard } from './admin-guard';

describe('adminGuard', () => {
  const isAuthenticated = signal(false);
  const isAdmin = signal(false);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated, isAdmin } },
      ],
    });
  });

  function runGuard() {
    return TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }

  // The guard redirects by returning a UrlTree; turn it into a string to compare
  function redirectOf(result: unknown): string {
    expect(result).toBeInstanceOf(UrlTree);
    return TestBed.inject(Router).serializeUrl(result as UrlTree);
  }

  it('sends a visitor to the login page', () => {
    isAuthenticated.set(false);
    isAdmin.set(false);

    expect(redirectOf(runGuard())).toBe('/auth/login');
  });

  it('sends a user who is not admin back to the list with a toast', () => {
    isAuthenticated.set(true);
    isAdmin.set(false);

    expect(redirectOf(runGuard())).toBe('/lost-objects');
    expect(TestBed.inject(ToastService).toasts()[0]).toMatchObject({
      type: 'error',
      message: 'Only admins can do this',
    });
  });

  it('lets an admin in', () => {
    isAuthenticated.set(true);
    isAdmin.set(true);

    expect(runGuard()).toBe(true);
  });
});
