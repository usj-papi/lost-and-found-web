import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FindLostObjectByIdUseCase } from '../../../contexts/lost-object/application/usecases/find-lost-object-by-id.usecase';
import { LostObject } from '../../../contexts/lost-object/domain/entities/lost-object.entity';

@Component({
  imports: [],
  selector: 'app-lost-objects-detail',
  styleUrl: './lost-objects-detail.css',
  templateUrl: './lost-objects-detail.html',
})
export class LostObjectsDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly findLostObjectByIdUseCase = inject(FindLostObjectByIdUseCase);
  private readonly router = inject(Router);

  private readonly lostObject = signal<LostObject | null>(null);

  ngOnInit(): void {
    this.findLostObjectByIdUseCase
      .execute(this.id())
      .then((lostObject) => {
        this.lostObject.set(lostObject);
      })
      .catch((error) => {
        console.error('Error fetching lost object:', error);
        this.router.navigate(['/404']);
      });
  }
}
