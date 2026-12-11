import { Component, input } from '@angular/core';
import { Skeleton } from '../skeleton/skeleton';

// Each color uses a background token from tokens.css
export type HighlightCardColor = 'blue' | 'purple' | 'mint' | 'yellow';

@Component({
  imports: [Skeleton],
  selector: 'app-highlight-card',
  styleUrl: './highlight-card.css',
  templateUrl: './highlight-card.html',
})
export class HighlightCard {
  title = input<string>();
  value = input<string | number>();
  // Optional small line under the value
  hint = input<string>();
  color = input<HighlightCardColor>('blue');
  // Shows a skeleton instead of the value while the data loads
  loading = input(false);
}
