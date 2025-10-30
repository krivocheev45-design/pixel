import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private genAI: GoogleGenAI;
  public readonly error = signal<string | null>(null);
  public readonly loading = signal<boolean>(false);

  constructor() {
    if (!process.env.API_KEY) {
      const errorMessage = "API key not found. Please ensure the API_KEY environment variable is set.";
      console.error(errorMessage);
      this.error.set(errorMessage);
      // Create a mock instance to prevent further crashes, but it won't work.
      this.genAI = new GoogleGenAI({ apiKey: "INVALID_KEY" });
      return;
    }
    this.genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generatePaletteFromImage(base64ImageData: string): Promise<string[] | null> {
    this.loading.set(true);
    this.error.set(null);
    try {
        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64ImageData,
            },
        };
        const textPart = {
            text: `Analyze this image and generate a color palette of 16 distinct colors that represent its main colors, suitable for pixel art. Return a JSON object with a 'palette' key, containing an array of 16 hex color strings (e.g., ["#FFFFFF", ...]).`,
        };
        
        const response = await this.genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        palette: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        }
                    }
                }
            }
        });

        const jsonResponse = JSON.parse(response.text);
        return jsonResponse.palette || null;

    } catch (e) {
      console.error(e);
      this.error.set('Failed to generate palette. Check console for details.');
      return null;
    } finally {
      this.loading.set(false);
    }
  }

  async pixelateImage(base64ImageData: string, gridSize: number): Promise<string[][] | null> {
    this.loading.set(true);
    this.error.set(null);
    try {
        const imagePart = {
            inlineData: { mimeType: 'image/jpeg', data: base64ImageData },
        };
        const textPart = {
            text: `Analyze this image and convert it into a ${gridSize}x${gridSize} pixel art representation. Provide the output as a JSON object with a key 'pixels' which is a 2D array of hex color strings. The array must have ${gridSize} rows and ${gridSize} columns. Simplify details to fit the pixel art style.`,
        };

        const response = await this.genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        pixels: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            }
                        }
                    }
                }
            }
        });

        const jsonResponse = JSON.parse(response.text);
        return jsonResponse.pixels || null;
    } catch (e) {
      console.error(e);
      this.error.set('Failed to generate pixel art. Check console for details.');
      return null;
    } finally {
      this.loading.set(false);
    }
  }
}
