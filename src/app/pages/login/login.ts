import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LoginUseCase } from '../../../contexts/users/application/usecases/login.usecase';
import { Credentials } from '../../../contexts/users/domain/entities/credentials.entity';
import { TextInput } from '../../components/forms/text-input/text-input';

@Component({
  imports: [FormField, TextInput, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  private readonly loginUseCase = inject(LoginUseCase);

  private readonly loginModel = signal<Credentials>({
    username: '',
    password: '',
  });

  protected readonly loginForm = form(this.loginModel, (schema) => {
    required(schema.username, { message: 'Username is required' });
    required(schema.password, { message: 'Password is required' });
  });

  protected handleLogin(event: Event): void {
    event.preventDefault();

    // submit() marks every field as touched and only runs the action if the form is valid
    submit(this.loginForm, async () => {
      // LoginUseCase returns false on wrong credentials (the interceptor already showed the toast)
      const loggedIn = await this.loginUseCase.execute(this.loginModel());

      if (loggedIn) {
        this.router.navigate(['/']);
      }
    });
  }
}
