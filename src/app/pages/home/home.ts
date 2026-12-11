import { Component } from '@angular/core';
import { HighlightCard } from '../../components/highlight-card/highlight-card';

@Component({
  imports: [HighlightCard],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {}
