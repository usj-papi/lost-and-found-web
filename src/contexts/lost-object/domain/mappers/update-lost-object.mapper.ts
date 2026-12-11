import { Mapper } from '../../../shared/domain/mappers/mapper.contract';
import { UpdateLostObjectDTO } from '../dtos/update-lost-object.dto';
import { UpdateLostObject } from '../entities/update-lost-object.entity';
import { LostObjectStatusMapper } from './lost-object-status.mapper';

export class UpdateLostObjectMapper implements Mapper<UpdateLostObject, UpdateLostObjectDTO> {
  toDTO(entity: UpdateLostObject): UpdateLostObjectDTO {
    return {
      name: entity.name,
      description: entity.description,
      location: entity.location,
      status: LostObjectStatusMapper.toDTO(entity.status),
    };
  }

  toEntity(dto: UpdateLostObjectDTO): UpdateLostObject {
    return {
      name: dto.name,
      description: dto.description,
      location: dto.location,
      status: LostObjectStatusMapper.toEntity(dto.status),
    };
  }
}
