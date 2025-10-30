import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class ToolbarComponent {
  palette = input.required<string[]>();
  selectedColor = input.required<string>();

  colorSelect = output<string>();
  clearCanvas = output<void>();

  onColorSelect(color: string) {
    this.colorSelect.emit(color);
  }
  
  onClearCanvas() {
    this.clearCanvas.emit();
  }
}
