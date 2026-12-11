import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HighlightCard } from './highlight-card';

describe('HighlightCard', () => {
  let fixture: ComponentFixture<HighlightCard>;

  beforeEach(() => {
    fixture = TestBed.createComponent(HighlightCard);
    fixture.componentRef.setInput('title', 'Returned');
    fixture.componentRef.setInput('value', 12);
  });

  const element = () => fixture.nativeElement as HTMLElement;

  it('shows the title and a numeric value', () => {
    fixture.detectChanges();

    expect(element().querySelector('.title')?.textContent?.trim()).toBe('Returned');
    expect(element().querySelector('.value')?.textContent?.trim()).toBe('12');
    expect(element().querySelector('.hint')).toBeNull();
  });

  it('shows the hint and the chosen color', () => {
    fixture.componentRef.setInput('hint', 'Back with their owner');
    fixture.componentRef.setInput('color', 'mint');
    fixture.detectChanges();

    expect(element().querySelector('.hint')?.textContent).toContain('Back with their owner');
    expect(element().querySelector('.highlight-card')!.classList).toContain('mint');
  });

  it('shows a skeleton instead of the value while loading', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    expect(element().querySelector('app-skeleton')).not.toBeNull();
    expect(element().querySelector('.value')).toBeNull();
  });
});
