import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DZ_TABLE_IMPORTS } from '@diezproyectos/diez-table';
import { LucidePlus, LucideRefreshCw, LucideSearch } from '@lucide/angular';
import { FindLostObjectsUseCase } from '../../../contexts/lost-object/application/usecases/find-lost-objects.usecase';
import {
  LostObject,
  LostObjectStatus,
} from '../../../contexts/lost-object/domain/entities/lost-object.entity';
import { Skeleton } from '../../components/skeleton/skeleton';
import { StatusBadge } from '../../components/status-badge/status-badge';
import { AuthService } from '../../services/auth/auth.service';

type StatusFilter = LostObjectStatus | 'all';

@Component({
  imports: [
    DZ_TABLE_IMPORTS,
    RouterLink,
    StatusBadge,
    Skeleton,
    LucideRefreshCw,
    LucideSearch,
    LucidePlus,
  ],
  selector: 'app-lost-objects',
  styleUrl: './lost-objects.css',
  templateUrl: './lost-objects.html',
})
export class LostObjects implements OnInit {
  private readonly findLostObjectsUseCase = inject(FindLostObjectsUseCase);
  private readonly authService = inject(AuthService);

  protected readonly isAdmin = computed(() => this.authService.isAdmin());

  protected readonly status = signal<'loading' | 'loaded' | 'error'>('loading');
  protected readonly lostObjects = signal<LostObject[]>([]);

  // Skeletons only the first time: a refresh keeps the current rows on screen
  protected readonly showSkeleton = computed(
    () => this.status() === 'loading' && this.lostObjects().length === 0,
  );
  protected readonly refreshing = computed(
    () => this.status() === 'loading' && this.lostObjects().length > 0,
  );

  protected readonly query = signal('');
  protected readonly statusFilter = signal<StatusFilter>('all');

  protected readonly statusFilters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'stored', label: 'Stored' },
    { value: 'returned', label: 'Returned' },
  ];

  protected readonly skeletonRows = [1, 2, 3, 4, 5];

  protected readonly isFiltering = computed(
    () => this.query().trim() !== '' || this.statusFilter() !== 'all',
  );

  protected readonly filteredLostObjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    const status = this.statusFilter();

    return this.lostObjects().filter((lostObject) => {
      const matchesStatus = status === 'all' || lostObject.status === status;
      const matchesQuery = [lostObject.name, lostObject.location, lostObject.description].some(
        (text) => text.toLowerCase().includes(query),
      );

      return matchesStatus && matchesQuery;
    });
  });

  protected readonly countText = computed(() => {
    const total = this.lostObjects().length;
    const noun = total === 1 ? 'lost object' : 'lost objects';

    return this.isFiltering()
      ? `${this.filteredLostObjects().length} of ${total} ${noun}`
      : `${total} ${noun}`;
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');

    this.findLostObjectsUseCase
      .execute()
      .then((lostObjects) => {
        this.lostObjects.set(lostObjects);
        this.status.set('loaded');
      })
      .catch(() => {
        // The interceptor already showed a toast with the details
        this.status.set('error');
      });
  }

  protected clearFilters(): void {
    this.query.set('');
    this.statusFilter.set('all');
  }
}
