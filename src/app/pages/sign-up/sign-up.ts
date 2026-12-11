import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { CreateUserUseCase } from '../../../contexts/users/application/usecases/create-user.usecase';
import { CreateUser } from '../../../contexts/users/domain/entities/create-user.entity';
import { ApiError } from '../../../contexts/shared/domain/errors/api.error';
import { TextInput } from '../../components/forms/text-input/text-input';
import { ToastService } from '../../services/toast/toast.service';

@Component({
  imports: [FormField, TextInput, RouterLink],
  selector: 'app-sign-up',
  styleUrl: './sign-up.css',
  templateUrl: './sign-up.html',
})
export class SignUp {
  private readonly router = inject(Router);
  private readonly createUserUseCase = inject(CreateUserUseCase);
  private readonly toastService = inject(ToastService);

  private readonly signUpModel = signal<CreateUser>({
    name: '',
    username: '',
    email: '',
    password: '',
  });

  protected readonly signUpForm = form(this.signUpModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.username, { message: 'Username is required' });
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
    required(schema.password, { message: 'Password is required' });
  });

  protected handleSignUp(event: Event): void {
    event.preventDefault();

    submit(this.signUpForm, async () => {
      try {
        await this.createUserUseCase.execute(this.signUpModel());
        this.toastService.success('Account created. You can log in now.');
        this.router.navigate(['/auth/login']);
      } catch (error) {
        // ApiError: the interceptor already showed a toast, nothing else to do
        if (!(error instanceof ApiError)) {
          throw error;
        }
      }
    });
  }
}
