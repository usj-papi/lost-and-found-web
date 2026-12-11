import { inject, Injectable } from '@angular/core';
import { CreateUser } from '../domain/entities/create-user.entity';
import { Credentials } from '../domain/entities/credentials.entity';
import { NewUser } from '../domain/entities/new-user.entity';
import { Tokens } from '../domain/entities/tokens.entity';
import { UpdateUser } from '../domain/entities/update-user.entity';
import { User } from '../domain/entities/user.entity';
import { CreateUserMapper } from '../domain/mappers/create-user.mapper';
import { CredentialsMapper } from '../domain/mappers/credentials.mapper';
import { NewUserMapper } from '../domain/mappers/new-user.mapper';
import { PublicUserMapper } from '../domain/mappers/public-user.mapper';
import { TokensMapper } from '../domain/mappers/tokens.mapper';
import { UpdateUserMapper } from '../domain/mappers/update-user.mapper';
import { UserRepository } from '../domain/user.contract.repository';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly userRepository = inject(UserRepository);
  private readonly publicUserMapper = new PublicUserMapper();
  private readonly createUserMapper = new CreateUserMapper();
  private readonly newUserMapper = new NewUserMapper();
  private readonly updateUserMapper = new UpdateUserMapper();

  createUser(user: CreateUser): Promise<User> {
    const createUserDTO = this.createUserMapper.toDTO(user);
    return this.userRepository
      .create(createUserDTO)
      .then((publicUserDTO) => this.publicUserMapper.toEntity(publicUserDTO));
  }

  createUserAsAdmin(user: NewUser): Promise<User> {
    return this.userRepository
      .createAsAdmin(this.newUserMapper.toDTO(user))
      .then((publicUserDTO) => this.publicUserMapper.toEntity(publicUserDTO));
  }

  loginUser(credentials: Credentials): Promise<Tokens> {
    const credentialsDTO = new CredentialsMapper().toDTO(credentials);
    return this.userRepository.loginUser(credentialsDTO).then((tokensDTO) => {
      return new TokensMapper().toEntity(tokensDTO);
    });
  }

  getAllUsers(): Promise<User[]> {
    return this.userRepository.getAllUsers().then((publicUserDTOs) => {
      return publicUserDTOs.map((publicUserDTO) => this.publicUserMapper.toEntity(publicUserDTO));
    });
  }

  getUserById(id: string): Promise<User | null> {
    return this.userRepository
      .findById(id)
      .then((publicUserDTO) =>
        publicUserDTO ? this.publicUserMapper.toEntity(publicUserDTO) : null,
      );
  }

  updateUser(id: string, changes: UpdateUser): Promise<User> {
    return this.userRepository
      .update(id, this.updateUserMapper.toDTO(changes))
      .then((publicUserDTO) => this.publicUserMapper.toEntity(publicUserDTO));
  }

  refresh(refreshToken: string): Promise<Tokens> {
    return this.userRepository.refresh(refreshToken).then((tokensDTO) => {
      return new TokensMapper().toEntity(tokensDTO);
    });
  }
}
