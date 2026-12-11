import { inject, Injectable } from '@angular/core';
import { UseCase } from '../../../shared/application/usecase';
import { CreateLostObject } from '../../domain/entities/create-lost-object.entity';
import { LostObject } from '../../domain/entities/lost-object.entity';
import { LostObjectService } from '../lost-object.service';

@Injectable({
  providedIn: 'root',
})
export class CreateLostObjectUseCase extends UseCase<CreateLostObject, LostObject> {
  private readonly lostObjectService = inject(LostObjectService);

  override execute(lostObject: CreateLostObject): Promise<LostObject> {
    return this.lostObjectService.createLostObject(lostObject);
  }
}
