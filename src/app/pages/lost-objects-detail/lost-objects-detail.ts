import { HttpStatusCode } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucidePencil } from '@lucide/angular';
import { FindLostObjectByIdUseCase } from '../../../contexts/lost-object/application/usecases/find-lost-object-by-id.usecase';
import { LostObject } from '../../../contexts/lost-object/domain/entities/lost-object.entity';
import { ApiError } from '../../../contexts/shared/domain/errors/api.error';
import { Skeleton } from '../../components/skeleton/skeleton';
import { StatusBadge } from '../../components/status-badge/status-badge';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  imports: [RouterLink, StatusBadge, Skeleton, LucideArrowLeft, LucidePencil],
  selector: 'app-lost-objects-detail',
  styleUrl: './lost-objects-detail.css',
  templateUrl: './lost-objects-detail.html',
})
export class LostObjectsDetail implements OnInit {
  // Filled from the :id route param (withComponentInputBinding)
  readonly id = input.required<string>();

  private readonly findLostObjectByIdUseCase = inject(FindLostObjectByIdUseCase);
  protected readonly authService = inject(AuthService);

  // One signal says what the page is showing right now
  protected readonly status = signal<'loading' | 'loaded' | 'not-found' | 'error'>('loading');
  protected readonly lostObject = signal<LostObject | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');

    this.findLostObjectByIdUseCase
      .execute(this.id())
      .then((lostObject) => {
        this.lostObject.set(lostObject);
        this.status.set(lostObject ? 'loaded' : 'not-found');
      })
      .catch((error) => {
        // The interceptor already showed a toast; here we only pick what to render
        const notFound = error instanceof ApiError && error.status === HttpStatusCode.NotFound;
        this.status.set(notFound ? 'not-found' : 'error');
      });
  }
}
