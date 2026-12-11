import { Component, computed, input } from '@angular/core';
import { UserRole } from '../../../contexts/users/domain/entities/user.entity';
import { Badge, BadgeType } from '../badge/badge';

// One place that decides how each role looks
const ROLE_BADGES: Record<UserRole, { type: BadgeType; label: string }> = {
  admin: { type: BadgeType.Primary, label: 'Admin' },
  visitor: { type: BadgeType.Secondary, label: 'Visitor' },
};

@Component({
  imports: [Badge],
  selector: 'app-role-badge',
  template: `<app-badge [badgeType]="badge().type">{{ badge().label }}</app-badge>`,
})
export class RoleBadge {
  readonly role = input.required<UserRole>();

  protected readonly badge = computed(() => ROLE_BADGES[this.role()]);
}
