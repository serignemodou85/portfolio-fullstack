import { Component, HostListener, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-edit-modal',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './edit-modal.component.html',
  styleUrl: './edit-modal.component.scss'
})
export class EditModalComponent {
  title = input('Modifier');
  open = input(false);
  closed = output<void>();

  close(): void {
    this.closed.emit();
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (this.open() && event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }
}
