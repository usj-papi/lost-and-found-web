import { Injectable } from '@angular/core';
import { LostObjectDTO } from './dtos/lost-object.dto';
import { UpdateLostObjectDTO } from './dtos/update-lost-object.dto';

@Injectable({
  providedIn: 'root',
})
export abstract class LostObjectRepository {
  abstract findAll(): Promise<LostObjectDTO[]>;
  abstract findById(id: string): Promise<LostObjectDTO | null>;
  abstract create(lostObject: UpdateLostObjectDTO): Promise<LostObjectDTO>;
  abstract update(id: string, lostObject: UpdateLostObjectDTO): Promise<LostObjectDTO>;
}
