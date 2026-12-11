import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowLeft } from '@lucide/angular';
import { CreateLostObjectUseCase } from '../../../contexts/lost-object/application/usecases/create-lost-object.usecase';
import { LostObject } from '../../../contexts/lost-object/domain/entities/lost-object.entity';
import { ApiError } from '../../../contexts/shared/domain/errors/api.error';
import { SelectInput } from '../../components/forms/select-input/select-input';
import { TextInput } from '../../components/forms/text-input/text-input';
import { TextareaInput } from '../../components/forms/textarea-input/textarea-input';
import { ToastService } from '../../services/toast/toast.service';

@Component({
  imports: [TextInput, TextareaInput, SelectInput, FormField, RouterLink, LucideArrowLeft],
  selector: 'app-create-lost-object',
  styleUrl: './create-lost-object.css',
  templateUrl: './create-lost-object.html',
})
export class CreateLostObject {
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  private readonly createLostObjectUseCase = inject(CreateLostObjectUseCase);

  public lostObjectModel = signal<LostObject>({
    id: '',
    name: '',
    description: '',
    location: '',
    status: 'stored',
  });

  public lostObjectForm = form(this.lostObjectModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.description, { message: 'Description is required' });
    required(schema.location, { message: 'Location is required' });
  });

  public statusOptions = [
    { value: 'stored', label: 'Stored' },
    { value: 'returned', label: 'Returned' },
  ];

  public handleCreate(event: Event): void {
    event.preventDefault();

    submit(this.lostObjectForm, async () => {
      try {
        await this.createLostObjectUseCase.execute(this.lostObjectModel());
        this.toastService.success('Changes saved');
        this.router.navigate(['/lost-objects']);
      } catch (error) {
        // ApiError: the interceptor already showed a toast, nothing else to do
        if (!(error instanceof ApiError)) {
          throw error;
        }
      }
    });
  }
}
