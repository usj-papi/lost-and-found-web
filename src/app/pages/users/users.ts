import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DZ_TABLE_IMPORTS } from '@diezproyectos/diez-table';
import { LucidePencil, LucideRefreshCw, LucideSearch, LucideUserPlus } from '@lucide/angular';
import { GetAllUsersUseCase } from '../../../contexts/users/application/usecases/get-all-users.usecase';
import { User, UserRole } from '../../../contexts/users/domain/entities/user.entity';
import { RoleBadge } from '../../components/role-badge/role-badge';
import { Skeleton } from '../../components/skeleton/skeleton';

type RoleFilter = UserRole | 'all';

@Component({
  imports: [
    DZ_TABLE_IMPORTS,
    DatePipe,
    RouterLink,
    RoleBadge,
    Skeleton,
    LucidePencil,
    LucideRefreshCw,
    LucideSearch,
    LucideUserPlus,
  ],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users implements OnInit {
  private readonly getAllUsersUseCase = inject(GetAllUsersUseCase);

  protected readonly status = signal<'loading' | 'loaded' | 'error'>('loading');
  protected readonly users = signal<User[]>([]);

  // Skeletons only the first time: a refresh keeps the current rows on screen
  protected readonly showSkeleton = computed(
    () => this.status() === 'loading' && this.users().length === 0,
  );
  protected readonly refreshing = computed(
    () => this.status() === 'loading' && this.users().length > 0,
  );

  protected readonly query = signal('');
  protected readonly roleFilter = signal<RoleFilter>('all');

  protected readonly roleFilters: { value: RoleFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'admin', label: 'Admins' },
    { value: 'visitor', label: 'Visitors' },
  ];

  protected readonly skeletonRows = [1, 2, 3, 4, 5];

  protected readonly isFiltering = computed(
    () => this.query().trim() !== '' || this.roleFilter() !== 'all',
  );

  protected readonly filteredUsers = computed(() => {
    const query = this.query().trim().toLowerCase();
    const role = this.roleFilter();

    return this.users().filter((user) => {
      const matchesRole = role === 'all' || user.role === role;
      // name and email can be missing, so ?? '' keeps toLowerCase() safe
      const matchesQuery = [user.name, user.username, user.email].some((text) =>
        (text ?? '').toLowerCase().includes(query),
      );

      return matchesRole && matchesQuery;
    });
  });

  protected readonly countText = computed(() => {
    const total = this.users().length;
    const noun = total === 1 ? 'user' : 'users';

    return this.isFiltering()
      ? `${this.filteredUsers().length} of ${total} ${noun}`
      : `${total} ${noun}`;
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');

    this.getAllUsersUseCase
      .execute()
      .then((users) => {
        this.users.set(users);
        this.status.set('loaded');
      })
      .catch(() => {
        // The interceptor already showed a toast with the details
        this.status.set('error');
      });
  }

  protected clearFilters(): void {
    this.query.set('');
    this.roleFilter.set('all');
  }
}
