import { inject, Injectable } from '@angular/core';
import { UseCase } from '../../../shared/application/usecase';
import { LostObject } from '../../domain/entities/lost-object.entity';
import { UpdateLostObject } from '../../domain/entities/update-lost-object.entity';
import { LostObjectService } from '../lost-object.service';

type UpdateLostObjectInput = { id: string; lostObject: UpdateLostObject };

@Injectable({
  providedIn: 'root',
})
export class UpdateLostObjectUseCase extends UseCase<UpdateLostObjectInput, LostObject> {
  private readonly lostObjectService = inject(LostObjectService);

  override execute({ id, lostObject }: UpdateLostObjectInput): Promise<LostObject> {
    return this.lostObjectService.updateLostObject(id, lostObject);
  }
}
