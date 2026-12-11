import { inject, Injectable } from '@angular/core';
import { UseCase } from '../../../shared/application/usecase';
import { UpdateUser } from '../../domain/entities/update-user.entity';
import { User } from '../../domain/entities/user.entity';
import { UserService } from '../user.service';

type UpdateUserInput = { id: string; changes: UpdateUser };

@Injectable({
  providedIn: 'root',
})
export class UpdateUserUseCase extends UseCase<UpdateUserInput, User> {
  private readonly userService = inject(UserService);

  override execute({ id, changes }: UpdateUserInput): Promise<User> {
    return this.userService.updateUser(id, changes);
  }
}
