import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';

@Component({
  selector: 'app-text-input',
  styleUrl: './text-input.css',
  templateUrl: './text-input.html',
})
export class TextInput implements FormValueControl<string> {
  // Filled in automatically by [formField]
  readonly value = model('');
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();

  // Set by the parent
  readonly label = input.required<string>();
  readonly type = input<'text' | 'email' | 'password'>('text');
  readonly placeholder = input('');
  readonly autocomplete = input('off');

  // Only complain after the user has left the field (or tried to submit)
  protected readonly showErrors = computed(() => this.touched() && this.invalid());
}
