import { Component, inject } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { ToastService } from '../../services/toast/toast.service';

@Component({
  imports: [LucideX],
  selector: 'app-toasts',
  styleUrl: './toasts.css',
  templateUrl: './toasts.html',
})
export class Toasts {
  protected readonly toastService = inject(ToastService);
}
