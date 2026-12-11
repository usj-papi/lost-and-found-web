import { Component, computed, input } from '@angular/core';
import { LostObjectStatus } from '../../../contexts/lost-object/domain/entities/lost-object.entity';
import { Badge, BadgeType } from '../badge/badge';

// One place that decides how each status looks
const STATUS_BADGES: Record<LostObjectStatus, { type: BadgeType; label: string }> = {
  returned: { type: BadgeType.Primary, label: 'Returned' },
  stored: { type: BadgeType.Secondary, label: 'Stored' },
};

@Component({
  imports: [Badge],
  selector: 'app-status-badge',
  template: `<app-badge [badgeType]="badge().type">{{ badge().label }}</app-badge>`,
})
export class StatusBadge {
  readonly status = input.required<LostObjectStatus>();

  protected readonly badge = computed(() => STATUS_BADGES[this.status()]);
}
