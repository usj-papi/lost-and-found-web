import { HttpStatusCode } from '@angular/common/http';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowLeft } from '@lucide/angular';
import { ApiError } from '../../../contexts/shared/domain/errors/api.error';
import { GetUserByIdUseCase } from '../../../contexts/users/application/usecases/get-user-by-id.usecase';
import { UpdateUserUseCase } from '../../../contexts/users/application/usecases/update-user.usecase';
import { UpdateUser } from '../../../contexts/users/domain/entities/update-user.entity';
import { User, UserRole } from '../../../contexts/users/domain/entities/user.entity';
import { SelectInput, SelectOption } from '../../components/forms/select-input/select-input';
import { TextInput } from '../../components/forms/text-input/text-input';
import { Skeleton } from '../../components/skeleton/skeleton';
import { AuthService } from '../../services/auth/auth.service';
import { ToastService } from '../../services/toast/toast.service';

// What the form edits. An empty password means "keep the current one".
type UserEditForm = {
  name: string;
  username: string;
  email: string;
  role: UserRole;
  password: string;
};

@Component({
  imports: [FormField, TextInput, SelectInput, Skeleton, RouterLink, LucideArrowLeft],
  selector: 'app-user-edit',
  styleUrl: './user-edit.css',
  templateUrl: './user-edit.html',
})
export class UserEdit implements OnInit {
  // Filled from the :id route param (withComponentInputBinding)
  readonly id = input.required<string>();

  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly authService = inject(AuthService);
  private readonly getUserByIdUseCase = inject(GetUserByIdUseCase);
  private readonly updateUserUseCase = inject(UpdateUserUseCase);

  protected readonly status = signal<'loading' | 'loaded' | 'not-found' | 'error'>('loading');

  // The user as it came from the API, to know what changed when saving
  private readonly user = signal<User | null>(null);

  // The API does not let an admin change their own role
  protected readonly isSelf = computed(() => this.authService.getUser()?.id === this.id());

  // Starts empty and is filled when the user arrives
  private readonly userModel = signal<UserEditForm>({
    name: '',
    username: '',
    email: '',
    role: 'visitor',
    password: '',
  });

  protected readonly userForm = form(this.userModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.username, { message: 'Username is required' });
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Enter a valid email' });
  });

  protected readonly roleOptions: SelectOption[] = [
    { value: 'visitor', label: 'Visitor' },
    { value: 'admin', label: 'Admin' },
  ];

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');

    this.getUserByIdUseCase
      .execute(this.id())
      .then((user) => {
        if (!user) {
          this.status.set('not-found');
          return;
        }

        this.user.set(user);
        this.userModel.set({
          name: user.name ?? '',
          username: user.username,
          email: user.email ?? '',
          role: user.role,
          password: '',
        });
        this.status.set('loaded');
      })
      .catch((error) => {
        // The interceptor already showed a toast; here we only pick what to render
        const notFound = error instanceof ApiError && error.status === HttpStatusCode.NotFound;
        this.status.set(notFound ? 'not-found' : 'error');
      });
  }

  protected handleSave(event: Event): void {
    event.preventDefault();

    submit(this.userForm, async () => {
      const changes = this.changedFields();

      if (Object.keys(changes).length === 0) {
        this.toastService.show('No changes to save');
        return;
      }

      try {
        await this.updateUserUseCase.execute({ id: this.id(), changes });
        this.toastService.success('Changes saved');
        this.router.navigate(['/users']);
      } catch (error) {
        // ApiError: the interceptor already showed a toast, nothing else to do
        if (!(error instanceof ApiError)) {
          throw error;
        }
      }
    });
  }

  // PATCH only needs what is different from the loaded user
  private changedFields(): UpdateUser {
    const user = this.user();
    const values = this.userModel();
    const changes: UpdateUser = {};

    if (!user) {
      return changes;
    }

    if (values.name !== (user.name ?? '')) changes.name = values.name;
    if (values.username !== user.username) changes.username = values.username;
    if (values.email !== (user.email ?? '')) changes.email = values.email;
    // Never send the role when editing yourself: the API would reject a change
    if (!this.isSelf() && values.role !== user.role) changes.role = values.role;
    // A blank password keeps the current one (the API rejects empty strings)
    if (values.password !== '') changes.password = values.password;

    return changes;
  }
}
