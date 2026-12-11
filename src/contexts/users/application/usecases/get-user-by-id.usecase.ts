import { inject, Injectable } from '@angular/core';
import { UseCase } from '../../../shared/application/usecase';
import { User } from '../../domain/entities/user.entity';
import { UserService } from '../user.service';

@Injectable({
  providedIn: 'root',
})
export class GetUserByIdUseCase extends UseCase<string, User | null> {
  private readonly userService = inject(UserService);

  override execute(id: string): Promise<User | null> {
    return this.userService.getUserById(id);
  }
}
