import { HttpStatusCode } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowLeft } from '@lucide/angular';
import { FindLostObjectByIdUseCase } from '../../../contexts/lost-object/application/usecases/find-lost-object-by-id.usecase';
import { UpdateLostObjectUseCase } from '../../../contexts/lost-object/application/usecases/update-lost-object.usecase';
import { UpdateLostObject } from '../../../contexts/lost-object/domain/entities/update-lost-object.entity';
import { ApiError } from '../../../contexts/shared/domain/errors/api.error';
import { SelectInput, SelectOption } from '../../components/forms/select-input/select-input';
import { TextInput } from '../../components/forms/text-input/text-input';
import { TextareaInput } from '../../components/forms/textarea-input/textarea-input';
import { Skeleton } from '../../components/skeleton/skeleton';
import { ToastService } from '../../services/toast/toast.service';

@Component({
  imports: [
    FormField,
    TextInput,
    TextareaInput,
    SelectInput,
    Skeleton,
    RouterLink,
    LucideArrowLeft,
  ],
  selector: 'app-edit-lost-object',
  styleUrl: './edit-lost-object.css',
  templateUrl: './edit-lost-object.html',
})
export class EditLostObject implements OnInit {
  // Filled from the :id route param (withComponentInputBinding)
  readonly id = input.required<string>();

  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly findLostObjectByIdUseCase = inject(FindLostObjectByIdUseCase);
  private readonly updateLostObjectUseCase = inject(UpdateLostObjectUseCase);

  protected readonly status = signal<'loading' | 'loaded' | 'not-found' | 'error'>('loading');

  // Starts empty and is filled when the lost object arrives
  private readonly lostObjectModel = signal<UpdateLostObject>({
    name: '',
    description: '',
    location: '',
    status: 'stored',
  });

  protected readonly lostObjectForm = form(this.lostObjectModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.description, { message: 'Description is required' });
    required(schema.location, { message: 'Location is required' });
  });

  protected readonly statusOptions: SelectOption[] = [
    { value: 'stored', label: 'Stored' },
    { value: 'returned', label: 'Returned' },
  ];

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.status.set('loading');

    this.findLostObjectByIdUseCase
      .execute(this.id())
      .then((lostObject) => {
        if (!lostObject) {
          this.status.set('not-found');
          return;
        }

        this.lostObjectModel.set({
          name: lostObject.name,
          description: lostObject.description,
          location: lostObject.location,
          status: lostObject.status,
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

    submit(this.lostObjectForm, async () => {
      try {
        await this.updateLostObjectUseCase.execute({
          id: this.id(),
          lostObject: this.lostObjectModel(),
        });
        this.toastService.success('Changes saved');
        this.router.navigate(['/lost-objects', this.id()]);
      } catch (error) {
        // ApiError: the interceptor already showed a toast, nothing else to do
        if (!(error instanceof ApiError)) {
          throw error;
        }
      }
    });
  }
}
