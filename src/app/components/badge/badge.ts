import { Component, input } from '@angular/core';

export enum BadgeType {
  Primary = 'primary',
  Secondary = 'secondary',
}

@Component({
  imports: [],
  selector: 'app-badge',
  styleUrl: './badge.css',
  templateUrl: './badge.html',
})
export class Badge {
  public badgeType = input<BadgeType>(BadgeType.Primary);
}
