import { Component, ChangeDetectionStrategy, input, output, viewChild, ElementRef, effect, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pixel-canvas',
  templateUrl: './pixel-canvas.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class PixelCanvasComponent {
  gridSize = input.required<number>();
  selectedColor = input.required<string>();
  pixelData = input.required<string[][]>();
  pixelDataChange = output<string[][]>();

  canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('pixelCanvas');

  private ctx: CanvasRenderingContext2D | null = null;
  private isDrawing = false;
  private cellSize = 0;
  private currentDrawingData: string[][] = [];

  constructor() {
    afterNextRender(() => {
        const canvas = this.canvasRef().nativeElement;
        this.ctx = canvas.getContext('2d');
        if (!this.ctx) return;
        this.ctx.imageSmoothingEnabled = false;
        this.updateCanvasSizeAndGrid();
    });

    effect(() => {
        this.gridSize(); 
        const data = this.pixelData();
        this.currentDrawingData = data.map(row => [...row]);
        if (this.ctx) {
            this.updateCanvasSizeAndGrid();
        }
    });
  }

  private updateCanvasSizeAndGrid() {
      if (!this.ctx) return;
      const canvas = this.canvasRef().nativeElement;
      const canvasSize = 512;
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      this.cellSize = canvas.width / this.gridSize();
      this.drawGrid();
  }

  private drawGrid() {
    if (!this.ctx) return;
    const size = this.gridSize();
    const data = this.currentDrawingData;
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (data[y][x] && data[y][x] !== '#00000000') {
          this.ctx.fillStyle = data[y][x];
          this.ctx.fillRect(Math.floor(x * this.cellSize), Math.floor(y * this.cellSize), Math.ceil(this.cellSize), Math.ceil(this.cellSize));
        }
      }
    }
  }

  onMouseDown(event: MouseEvent) {
    this.isDrawing = true;
    this.drawPixel(event);
  }

  onMouseUp() {
    if(this.isDrawing) {
        this.isDrawing = false;
        this.pixelDataChange.emit(this.currentDrawingData);
    }
  }

  onMouseMove(event: MouseEvent) {
    if (this.isDrawing) {
      this.drawPixel(event);
    }
  }

  onMouseLeave() {
    this.onMouseUp();
  }

  private drawPixel(event: MouseEvent) {
    if (!this.ctx) return;
    const canvas = this.canvasRef().nativeElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const canvasX = (event.clientX - rect.left) * scaleX;
    const canvasY = (event.clientY - rect.top) * scaleY;

    const x = Math.floor(canvasX / this.cellSize);
    const y = Math.floor(canvasY / this.cellSize);

    const size = this.gridSize();
    if (x >= 0 && x < size && y >= 0 && y < size) {
      if (this.currentDrawingData[y][x] !== this.selectedColor()) {
        this.currentDrawingData[y][x] = this.selectedColor();
        this.ctx.fillStyle = this.selectedColor();
        this.ctx.fillRect(Math.floor(x * this.cellSize), Math.floor(y * this.cellSize), Math.ceil(this.cellSize), Math.ceil(this.cellSize));
      }
    }
  }
}
