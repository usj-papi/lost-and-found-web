import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserRepository } from '../../../contexts/users/domain/user.contract.repository';
import { UserHttpRepository } from '../../../contexts/users/infrastructure/user.http.repository';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';

// header.payload.signature with payload {"sub":"1","username":"ana","role":"admin"}
const FAKE_TOKEN = `x.${btoa(JSON.stringify({ sub: '1', username: 'ana', role: 'admin' }))}.y`;

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: UserRepository, useClass: UserHttpRepository },
      ],
    });
  });

  afterEach(() => localStorage.clear());

  it('isAuthenticated() updates after login when it was read before', () => {
    const authService = TestBed.inject(AuthService);
    expect(authService.isAuthenticated()).toBe(false);

    authService.setTokens(FAKE_TOKEN, 'refresh');

    expect(authService.isAuthenticated()).toBe(true);
  });

  it('isAdmin() is true only for a session with the admin role', () => {
    const authService = TestBed.inject(AuthService);
    expect(authService.isAdmin()).toBe(false);

    authService.setTokens(FAKE_TOKEN, 'refresh');
    expect(authService.isAdmin()).toBe(true);

    const visitorToken = `x.${btoa(JSON.stringify({ sub: '2', username: 'bob', role: 'visitor' }))}.y`;
    authService.setTokens(visitorToken, 'refresh');
    expect(authService.isAdmin()).toBe(false);
  });
});
