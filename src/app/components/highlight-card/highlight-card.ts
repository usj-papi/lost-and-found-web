import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-highlight-card',
  styleUrl: './highlight-card.css',
  templateUrl: './highlight-card.html',
})
export class HighlightCard {
  title = input<string>();
  value = input<string>();
}
