import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';

@Component({
  selector: 'app-textarea-input',
  styleUrl: './textarea-input.css',
  templateUrl: './textarea-input.html',
})
export class TextareaInput implements FormValueControl<string> {
  // Filled in automatically by [formField]
  readonly value = model('');
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();

  // Set by the parent
  readonly label = input.required<string>();
  readonly rows = input(4);
  readonly placeholder = input('');

  protected readonly showErrors = computed(() => this.touched() && this.invalid());
}
