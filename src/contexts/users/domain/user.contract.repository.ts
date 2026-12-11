import { Injectable } from '@angular/core';
import { CreateUserDTO } from './dtos/create-user.dto';
import { PublicUserDTO } from './dtos/public-user.dto';
import { TokensDTO } from './dtos/tokens.dto';
import { UpdateUserDTO } from './dtos/update-user.dto';

@Injectable({
  providedIn: 'root',
})
export abstract class UserRepository {
  abstract create(user: CreateUserDTO): Promise<PublicUserDTO>;
  abstract createAsAdmin(user: CreateUserDTO): Promise<PublicUserDTO>;
  abstract loginUser(credentials: { username: string; password: string }): Promise<TokensDTO>;
  abstract getAllUsers(): Promise<PublicUserDTO[]>;
  abstract findById(id: string): Promise<PublicUserDTO | null>;
  abstract update(id: string, changes: UpdateUserDTO): Promise<PublicUserDTO>;
  abstract refresh(refreshToken: string): Promise<TokensDTO>;
}
