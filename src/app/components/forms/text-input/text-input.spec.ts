import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { TextInput } from './text-input';

@Component({
  imports: [FormField, TextInput],
  template: `<app-text-input label="Name" [formField]="testForm.name" />`,
})
class Host {
  readonly model = signal({ name: 'Keys' });
  readonly testForm = form(this.model, (schema) => {
    required(schema.name, { message: 'Name is required' });
  });
}

describe('TextInput', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input')!;
    return { fixture, host: fixture.componentInstance, element, input };
  }

  it('shows the model value and links the label to the input', () => {
    const { element, input } = setup();

    expect(input.value).toBe('Keys');
    expect(element.querySelector('label')!.contains(input)).toBe(true);
    expect(element.querySelector('label')!.textContent).toContain('Name');
  });

  it('updates the model when the user types', () => {
    const { host, input } = setup();

    input.value = 'Umbrella';
    input.dispatchEvent(new Event('input'));

    expect(host.model().name).toBe('Umbrella');
  });

  it('marks the field as touched on blur', () => {
    const { host, input } = setup();
    expect(host.testForm.name().touched()).toBe(false);

    input.dispatchEvent(new Event('blur'));

    expect(host.testForm.name().touched()).toBe(true);
  });

  it('shows the errors only once the field is touched', async () => {
    const { fixture, element, input } = setup();
    input.value = '';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(element.textContent).not.toContain('Name is required');
    expect(input.classList).not.toContain('invalid');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(element.textContent).toContain('Name is required');
    expect(input.classList).toContain('invalid');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
