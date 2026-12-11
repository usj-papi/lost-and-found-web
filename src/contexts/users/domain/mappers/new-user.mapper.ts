import { Mapper } from '../../../shared/domain/mappers/mapper.contract';
import { CreateUserDTO } from '../dtos/create-user.dto';
import { NewUser } from '../entities/new-user.entity';

// Like CreateUserMapper, but it keeps the role
export class NewUserMapper implements Mapper<NewUser, CreateUserDTO> {
  toDTO(entity: NewUser): CreateUserDTO {
    return {
      username: entity.username,
      password: entity.password,
      name: entity.name,
      email: entity.email,
      role: entity.role,
    };
  }

  toEntity(dto: CreateUserDTO): NewUser {
    return {
      username: dto.username,
      password: dto.password,
      name: dto.name,
      email: dto.email,
      role: dto.role ?? 'visitor',
    };
  }
}
