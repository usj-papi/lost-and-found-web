import { Mapper } from '../../../shared/domain/mappers/mapper.contract';
import { UpdateUserDTO } from '../dtos/update-user.dto';
import { UpdateUser } from '../entities/update-user.entity';

// Copies only the fields that are present, so the PATCH changes nothing else
export class UpdateUserMapper implements Mapper<UpdateUser, UpdateUserDTO> {
  toDTO(entity: UpdateUser): UpdateUserDTO {
    const dto: UpdateUserDTO = {};

    if (entity.username !== undefined) dto.username = entity.username;
    if (entity.password !== undefined) dto.password = entity.password;
    if (entity.name !== undefined) dto.name = entity.name;
    if (entity.email !== undefined) dto.email = entity.email;
    if (entity.role !== undefined) dto.role = entity.role;

    return dto;
  }

  toEntity(dto: UpdateUserDTO): UpdateUser {
    const entity: UpdateUser = {};

    if (dto.username !== undefined) entity.username = dto.username;
    if (dto.password !== undefined) entity.password = dto.password;
    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.email !== undefined) entity.email = dto.email;
    if (dto.role !== undefined) entity.role = dto.role;

    return entity;
  }
}
