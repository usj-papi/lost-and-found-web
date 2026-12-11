import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideBox,
  LucideHouse,
  LucideLogOut,
  LucidePanelLeft,
  LucidePanelRight,
  LucideUser,
} from '@lucide/angular';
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
    LucidePanelLeft,
    LucidePanelRight,
  ],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout {
  private readonly authService = inject(AuthService);
  protected readonly isAdmin = computed(() => this.authService.isAdmin());

  private readonly userName = computed(() =>
    this.authService.isAuthenticated() ? this.authService.getUser()?.username : 'Guest',
  );

  private readonly userRole = computed(() =>
    this.authService.isAuthenticated() ? this.authService.getUser()?.role : undefined,
  );
  private readonly isRightSidebarOpen = signal(true);
  private readonly isLeftSidebarOpen = signal(true);

  handleLogout(): void {
    this.authService.logout();
  }

  toggleLeftSidebar(): void {
    this.isLeftSidebarOpen.update((value) => !value);
  }

  toggleRightSidebar(): void {
    this.isRightSidebarOpen.update((value) => !value);
  }
}
