import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideBox, LucideHouse, LucideLogOut, LucideUser } from '@lucide/angular';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideHouse,
    LucideUser,
    LucideBox,
    LucideLogOut,
  ],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout {
  private readonly authService = inject(AuthService);

  private readonly userName = computed(() =>
    this.authService.isAuthenticated() ? this.authService.getUser()?.username : 'Guest',
  );

  private readonly userRole = computed(() =>
    this.authService.isAuthenticated() ? this.authService.getUser()?.role : undefined,
  );

  handleLogout(): void {
    this.authService.logout();
  }
}
