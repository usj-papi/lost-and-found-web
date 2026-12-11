import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { TextareaInput } from './textarea-input';

@Component({
  imports: [FormField, TextareaInput],
  template: `<app-textarea-input label="Description" [formField]="testForm.description" />`,
})
class Host {
  readonly model = signal({ description: 'Three keys' });
  readonly testForm = form(this.model, (schema) => {
    required(schema.description, { message: 'Description is required' });
  });
}

describe('TextareaInput', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const textarea = element.querySelector('textarea')!;
    return { fixture, host: fixture.componentInstance, element, textarea };
  }

  it('shows the model value and links the label to the textarea', () => {
    const { element, textarea } = setup();

    expect(textarea.value).toBe('Three keys');
    expect(element.querySelector('label')!.contains(textarea)).toBe(true);
  });

  it('updates the model when the user types', () => {
    const { host, textarea } = setup();

    textarea.value = 'Black umbrella';
    textarea.dispatchEvent(new Event('input'));

    expect(host.model().description).toBe('Black umbrella');
  });

  it('shows the errors only once the field is touched', async () => {
    const { fixture, host, element, textarea } = setup();
    textarea.value = '';
    textarea.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(element.textContent).not.toContain('Description is required');

    textarea.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(host.testForm.description().touched()).toBe(true);
    expect(element.textContent).toContain('Description is required');
  });
});
