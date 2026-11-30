import { UpperCasePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DZ_TABLE_IMPORTS } from '@diezproyectos/diez-table';
import { FindLostObjectsUseCase } from '../../../contexts/lost-object/application/usecases/find-lost-objects.usecase';
import { LostObject } from '../../../contexts/lost-object/domain/entities/lost-object.entity';
import { Badge, BadgeType } from '../../components/badge/badge';

@Component({
  imports: [DZ_TABLE_IMPORTS, Badge, UpperCasePipe, RouterLink],
  selector: 'app-lost-objects',
  styleUrl: './lost-objects.css',
  templateUrl: './lost-objects.html',
})
export class LostObjects implements OnInit {
  badgeTypeEnum = BadgeType;

  private readonly findAllLostObjectsUseCase = inject(FindLostObjectsUseCase);

  public lostObjects = signal<LostObject[] | null>(null);

  ngOnInit() {
    this.findAllLostObjectsUseCase.execute().then((lostObjects) => {
      this.lostObjects.set(lostObjects);
    });
  }
}
