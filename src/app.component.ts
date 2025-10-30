import { Component, ChangeDetectionStrategy, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { PixelCanvasComponent } from './components/pixel-canvas/pixel-canvas.component';
import { ControlsComponent } from './components/controls/controls.component';
import { GeminiService } from './services/gemini.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ToolbarComponent, PixelCanvasComponent, ControlsComponent],
  providers: [GeminiService]
})
export class AppComponent {
  // --- State Signals ---
  gridSize = signal(32);
  selectedColor = signal('#FFFFFF');
  palette: WritableSignal<string[]> = signal([
    '#FFFFFF', '#C2C2C2', '#858585', '#474747',
    '#000000', '#261758', '#143564', '#245A54',
    '#328427', '#589115', '#8E8516', '#C46F19',
    '#FF0000', '#D32214', '#9E244F', '#65218C',
  ]);
  pixelData: WritableSignal<string[][]> = signal(this.createEmptyGrid(32));
  uploadedImage = signal<string | null>(null);

  // --- Service Signals ---
  isLoading: WritableSignal<boolean>;
  error: WritableSignal<string | null>;

  constructor(private geminiService: GeminiService) {
      this.isLoading = this.geminiService.loading;
      this.error = this.geminiService.error;
  }

  // --- Helper Functions ---
  createEmptyGrid(size: number): string[][] {
    return Array(size).fill(null).map(() => Array(size).fill('#00000000')); // transparent
  }

  // --- Event Handlers ---
  handleGridSizeChange(newSize: number) {
    this.gridSize.set(newSize);
    this.pixelData.set(this.createEmptyGrid(newSize));
  }

  handleColorSelect(color: string) {
    this.selectedColor.set(color);
  }

  handleImageUpload(imageDataUrl: string) {
    const base64 = imageDataUrl.split(',')[1];
    this.uploadedImage.set(base64);
  }

  handleClearCanvas() {
    this.pixelData.set(this.createEmptyGrid(this.gridSize()));
  }

  async handleGeneratePalette() {
    const image = this.uploadedImage();
    if (!image) {
      this.error.set("Please upload an image first.");
      return;
    }
    const newPalette = await this.geminiService.generatePaletteFromImage(image);
    if (newPalette) {
      this.palette.set(newPalette);
      if (newPalette.length > 0) {
        this.selectedColor.set(newPalette[0]);
      }
    }
  }

  async handleAIPixelate() {
    const image = this.uploadedImage();
    const size = this.gridSize();
    if (!image) {
      this.error.set("Please upload an image first.");
      return;
    }
    const newPixelData = await this.geminiService.pixelateImage(image, size);
    if (newPixelData && newPixelData.length === size && newPixelData[0]?.length === size) {
      this.pixelData.set(newPixelData);
    } else {
        if (!this.error()) {
            this.error.set("AI failed to generate pixel art of the correct size. Please try again.");
        }
    }
  }
}
