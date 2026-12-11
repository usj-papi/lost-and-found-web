import { TestBed } from '@angular/core/testing';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  function render(status: 'returned' | 'stored') {
    const fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.badge') as HTMLElement;
  }

  it('shows a stored object with the secondary style', () => {
    const badge = render('stored');

    expect(badge.textContent?.trim()).toBe('Stored');
    expect(badge.classList).toContain('secondary');
  });

  it('shows a returned object with the primary style', () => {
    const badge = render('returned');

    expect(badge.textContent?.trim()).toBe('Returned');
    expect(badge.classList).toContain('primary');
  });
});
