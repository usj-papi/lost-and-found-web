import { Component, input } from '@angular/core';

// A grey shape that stands in for content while it loads
@Component({
  selector: 'app-skeleton',
  styleUrl: './skeleton.css',
  template: '',
  host: {
    'aria-hidden': 'true',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
})
export class Skeleton {
  // Any CSS length: '100%', '5em', '12px'...
  readonly width = input('100%');
  readonly height = input('1em');
}
