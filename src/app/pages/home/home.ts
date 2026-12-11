import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FindLostObjectsUseCase } from '../../../contexts/lost-object/application/usecases/find-lost-objects.usecase';
import { LostObject } from '../../../contexts/lost-object/domain/entities/lost-object.entity';
import { HighlightCard } from '../../components/highlight-card/highlight-card';
import { Skeleton } from '../../components/skeleton/skeleton';
import { StatusBadge } from '../../components/status-badge/status-badge';
import { AuthService } from '../../services/auth/auth.service';

// How many stored objects the "Waiting for their owner" list shows
const WAITING_LIST_SIZE = 5;

@Component({
  imports: [HighlightCard, RouterLink, Skeleton, StatusBadge],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly findLostObjectsUseCase = inject(FindLostObjectsUseCase);

  protected readonly status = signal<'loading' | 'loaded' | 'error'>('loading');
  protected readonly lostObjects = signal<LostObject[]>([]);

  protected readonly greeting = computed(() => {
    const user = this.authService.getUser();

    if (!this.authService.isAuthenticated() || !user) {
      return 'Welcome';
    }

    return `Welcome back, ${user.name || user.username}`;
  });

  protected readonly total = computed(() => this.lostObjects().length);

  protected readonly storedObjects = computed(() =>
    this.lostObjects().filter((lostObject) => lostObject.status === 'stored'),
  );

  protected readonly returnedCount = computed(
    () => this.lostObjects().filter((lostObject) => lostObject.status === 'returned').length,
  );

  // Percentage of objects that went back to their owner ('—' when there are none)
  protected readonly returnRate = computed(() => {
    if (this.total() === 0) {
      return '—';
    }

    return `${Math.round((this.returnedCount() / this.total()) * 100)}%`;
  });

  protected readonly waitingObjects = computed(() =>
    this.storedObjects().slice(0, WAITING_LIST_SIZE),
  );

  protected readonly skeletonLines = [1, 2, 3];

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
}
