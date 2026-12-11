import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowLeft } from '@lucide/angular';
import { ApiError } from '../../../contexts/shared/domain/errors/api.error';
import { AddUserUseCase } from '../../../contexts/users/application/usecases/add-user.usecase';
import { NewUser } from '../../../contexts/users/domain/entities/new-user.entity';
import { SelectInput, SelectOption } from '../../components/forms/select-input/select-input';
import { TextInput } from '../../components/forms/text-input/text-input';
import { ToastService } from '../../services/toast/toast.service';

@Component({
  imports: [FormField, TextInput, SelectInput, RouterLink, LucideArrowLeft],
  selector: 'app-user-create',
  styleUrl: './user-create.css',
  templateUrl: './user-create.html',
})
export class UserCreate {
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly addUserUseCase = inject(AddUserUseCase);

  private readonly userModel = signal<NewUser>({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'visitor',
  });

  protected readonly userForm = form(this.userModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.username, { message: 'Username is required' });
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
    required(schema.password, { message: 'Password is required' });
  });

  protected readonly roleOptions: SelectOption[] = [
    { value: 'visitor', label: 'Visitor' },
    { value: 'admin', label: 'Admin' },
  ];

  protected handleCreate(event: Event): void {
    event.preventDefault();

    submit(this.userForm, async () => {
      try {
        await this.addUserUseCase.execute(this.userModel());
        this.toastService.success('User created');
        this.router.navigate(['/users']);
      } catch (error) {
        // ApiError (e.g. 409 username taken): the interceptor already showed a toast
        if (!(error instanceof ApiError)) {
          throw error;
        }
      }
    });
  }
}
