import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { UserService } from '../../../contexts/users/application/user.service';
import { User, UserRole } from '../../../contexts/users/domain/entities/user.entity';
import { LocalStorageKeys, LocalStorageService } from '../local-storage/local-storage.service';

@Service()
export class AuthService {
  private readonly localStorageService = inject(LocalStorageService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  // Signals, so that isAuthenticated() recomputes after login and logout
  private readonly user = signal<User | undefined>(undefined);
  private readonly token = signal<string | undefined>(undefined);
  private refreshToken: string | undefined;

  public isAuthenticated = computed(() => !!this.token() && !!this.user());
  public isAdmin = computed(() => this.isAuthenticated() && this.user()?.role === 'admin');

  public getUser(): User | undefined {
    return this.user();
  }

  constructor() {
    this.token.set(this.localStorageService.getItem(LocalStorageKeys.TOKEN) ?? undefined);
    this.refreshToken =
      this.localStorageService.getItem(LocalStorageKeys.REFRESH_TOKEN) ?? undefined;

    this.decodeUserFromToken();
  }

  public setTokens(token: string, refreshToken: string): void {
    this.token.set(token);
    this.refreshToken = refreshToken;

    this.decodeUserFromToken();

    this.localStorageService.setItem(LocalStorageKeys.TOKEN, token);
    this.localStorageService.setItem(LocalStorageKeys.REFRESH_TOKEN, this.refreshToken);
  }

  public getToken(): string | undefined {
    return this.token();
  }

  public logout(): void {
    this.token.set(undefined);
    this.refreshToken = undefined;
    this.user.set(undefined);

    this.localStorageService.removeItem(LocalStorageKeys.TOKEN);
    this.localStorageService.removeItem(LocalStorageKeys.REFRESH_TOKEN);

    this.router.navigate(['/auth/login']);
  }

  public refresh(): Promise<string> {
    const refreshToken = this.refreshToken;

    if (!refreshToken) {
      return Promise.reject(new Error('No refresh token available'));
    }

    return this.userService.refresh(refreshToken).then((tokens) => {
      this.setTokens(tokens.token, tokens.refreshToken);
      return tokens.token;
    });
  }

  private decodeUserFromToken(): void {
    const token = this.token();

    if (!token) {
      return;
    }

    const jwtContent = jwtDecode<Record<string, string>>(token);

    this.user.set({
      id: jwtContent['sub'] ?? '',
      username: jwtContent['username'] ?? '',
      name: jwtContent['name'],
      role: (jwtContent['role'] as UserRole) ?? '',
    });
  }
}
