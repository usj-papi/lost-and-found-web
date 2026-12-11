import { inject, Injectable } from '@angular/core';
import { LostObject } from '../domain/entities/lost-object.entity';
import { UpdateLostObject } from '../domain/entities/update-lost-object.entity';
import { LostObjectRepository } from '../domain/lost-object.contract.repository';
import { LostObjectMapper } from '../domain/mappers/lost-object.mapper';
import { UpdateLostObjectMapper } from '../domain/mappers/update-lost-object.mapper';

@Injectable({
  providedIn: 'root',
})
export class LostObjectService {
  private readonly lostObjectsRepository = inject(LostObjectRepository);
  private readonly lostObjectMapper = new LostObjectMapper();
  private readonly updateLostObjectMapper = new UpdateLostObjectMapper();

  findAllLostObjects(): Promise<LostObject[]> {
    return this.lostObjectsRepository
      .findAll()
      .then((lostObjectsDTO) => lostObjectsDTO.map((dto) => this.lostObjectMapper.toEntity(dto)));
  }

  findLostObjectById(id: string): Promise<LostObject | null> {
    return this.lostObjectsRepository
      .findById(id)
      .then((lostObjectDTO) =>
        lostObjectDTO ? this.lostObjectMapper.toEntity(lostObjectDTO) : null,
      );
  }

  createLostObject(lostObject: UpdateLostObject): Promise<LostObject> {
    return this.lostObjectsRepository
      .create(this.updateLostObjectMapper.toDTO(lostObject))
      .then((lostObjectDTO) => this.lostObjectMapper.toEntity(lostObjectDTO));
  }

  updateLostObject(id: string, lostObject: UpdateLostObject): Promise<LostObject> {
    return this.lostObjectsRepository
      .update(id, this.updateLostObjectMapper.toDTO(lostObject))
      .then((lostObjectDTO) => this.lostObjectMapper.toEntity(lostObjectDTO));
  }
}
