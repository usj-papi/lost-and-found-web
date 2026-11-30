import { inject, Injectable } from '@angular/core';
import { UseCase } from '../../../shared/application/usecase';
import { LostObject } from '../../domain/entities/lost-object.entity';
import { LostObjectService } from '../lost-object.service';

@Injectable({
  providedIn: 'root',
})
export class FindLostObjectByIdUseCase extends UseCase<string, LostObject | null> {
  private readonly lostObjectService = inject(LostObjectService);

  override execute(id: string): Promise<LostObject | null> {
    return this.lostObjectService.findLostObjectById(id);
  }
}
