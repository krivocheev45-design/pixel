import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-controls',
  templateUrl: './controls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class ControlsComponent {
  gridSize = input.required<number>();
  
  gridSizeChange = output<number>();
  imageUpload = output<string>();
  generatePalette = output<void>();
  aiPixelate = output<void>();

  previewUrl = signal<string | null>(null);

  onGridSizeChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.gridSizeChange.emit(Number(value));
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl.set(e.target.result);
        this.imageUpload.emit(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  onGeneratePalette() {
    this.generatePalette.emit();
  }

  onAIPixelate() {
    this.aiPixelate.emit();
  }
}
