import { inject, Injectable } from '@angular/core';
import { UseCase } from '../../../shared/application/usecase';
import { NewUser } from '../../domain/entities/new-user.entity';
import { User } from '../../domain/entities/user.entity';
import { UserService } from '../user.service';

// Unlike sign-up (CreateUserUseCase), an admin can choose the role
@Injectable({
  providedIn: 'root',
})
export class AddUserUseCase extends UseCase<NewUser, User> {
  private readonly userService = inject(UserService);

  override execute(user: NewUser): Promise<User> {
    return this.userService.createUserAsAdmin(user);
  }
}
