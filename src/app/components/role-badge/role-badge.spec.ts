import { TestBed } from '@angular/core/testing';
import { UserRole } from '../../../contexts/users/domain/entities/user.entity';
import { RoleBadge } from './role-badge';

describe('RoleBadge', () => {
  function render(role: UserRole) {
    const fixture = TestBed.createComponent(RoleBadge);
    fixture.componentRef.setInput('role', role);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.badge') as HTMLElement;
  }

  it('shows an admin with the primary style', () => {
    const badge = render('admin');

    expect(badge.textContent?.trim()).toBe('Admin');
    expect(badge.classList).toContain('primary');
  });

  it('shows a visitor with the secondary style', () => {
    const badge = render('visitor');

    expect(badge.textContent?.trim()).toBe('Visitor');
    expect(badge.classList).toContain('secondary');
  });
});
