import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';
import { SelectInput } from './select-input';

type Status = 'stored' | 'returned';

@Component({
  imports: [FormField, SelectInput],
  template: `<app-select-input label="Status" [options]="options" [formField]="testForm.status" />`,
})
class Host {
  readonly options = [
    { value: 'stored', label: 'Stored' },
    { value: 'returned', label: 'Returned' },
  ];
  readonly model = signal<{ status: Status }>({ status: 'returned' });
  readonly testForm = form(this.model);
}

describe('SelectInput', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const select = element.querySelector('select')!;
    return { fixture, host: fixture.componentInstance, element, select };
  }

  it('renders the options and selects the model value', () => {
    const { element, select } = setup();

    expect(select.options.length).toBe(2);
    expect(select.value).toBe('returned');
    expect(element.querySelector('label')!.contains(select)).toBe(true);
  });

  it('updates the model when the user picks an option', () => {
    const { host, select } = setup();

    select.value = 'stored';
    select.dispatchEvent(new Event('change'));

    expect(host.model().status).toBe('stored');
  });

  it('marks the field as touched on blur', () => {
    const { host, select } = setup();

    select.dispatchEvent(new Event('blur'));

    expect(host.testForm.status().touched()).toBe(true);
  });
});
