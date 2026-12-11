import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { LucideChevronDown } from '@lucide/angular';

export type SelectOption = {
  value: string;
  label: string;
};

@Component({
  imports: [LucideChevronDown],
  selector: 'app-select-input',
  styleUrl: './select-input.css',
  templateUrl: './select-input.html',
})
export class SelectInput implements FormValueControl<string> {
  // Filled in automatically by [formField]
  readonly value = model('');
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();

  // Set by the parent
  readonly label = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();

  protected readonly showErrors = computed(() => this.touched() && this.invalid());
}
