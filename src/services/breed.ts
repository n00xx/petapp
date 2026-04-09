import type { BreedResult } from '../types';

// Breed identification service
// Currently uses a mock implementation for MVP development.
// Replace with a real API: Google Vision, custom CLIP model, or Hugging Face inference.

const BREED_DATA: Record<string, { traits: string[]; type: 'dog' | 'cat' }> = {
  'Golden Retriever': { traits: ['Amigable', 'Leal', 'Inteligente', 'Activo'], type: 'dog' },
  'Labrador': { traits: ['Juguetón', 'Cariñoso', 'Obediente', 'Energético'], type: 'dog' },
  'Pastor Alemán': { traits: ['Protector', 'Valiente', 'Inteligente', 'Leal'], type: 'dog' },
  'Chihuahua': { traits: ['Alerta', 'Valiente', 'Devoto', 'Vivaz'], type: 'dog' },
  'Bulldog Francés': { traits: ['Adaptable', 'Juguetón', 'Sociable', 'Tranquilo'], type: 'dog' },
  'Husky Siberiano': { traits: ['Independiente', 'Energético', 'Amistoso', 'Travieso'], type: 'dog' },
  'Poodle': { traits: ['Inteligente', 'Activo', 'Elegante', 'Orgulloso'], type: 'dog' },
  'Rottweiler': { traits: ['Seguro', 'Valiente', 'Leal', 'Tranquilo'], type: 'dog' },
  'Schnauzer': { traits: ['Amigable', 'Inteligente', 'Obediente', 'Alerta'], type: 'dog' },
  'Pitbull': { traits: ['Cariñoso', 'Leal', 'Valiente', 'Fuerte'], type: 'dog' },
  'Criollo (Mestizo)': { traits: ['Resistente', 'Adaptable', 'Leal', 'Único'], type: 'dog' },
  'Xoloitzcuintle': { traits: ['Calmado', 'Atento', 'Cariñoso', 'Antiguo'], type: 'dog' },
  'Siamés': { traits: ['Vocal', 'Cariñoso', 'Social', 'Inteligente'], type: 'cat' },
  'Persa': { traits: ['Tranquilo', 'Dulce', 'Elegante', 'Gentil'], type: 'cat' },
  'Gato Doméstico': { traits: ['Independiente', 'Curioso', 'Ágil', 'Cariñoso'], type: 'cat' },
  'Maine Coon': { traits: ['Grande', 'Amigable', 'Juguetón', 'Gentil'], type: 'cat' },
};

const BREED_NAMES = Object.keys(BREED_DATA);

export async function identifyBreed(_photoUri: string): Promise<BreedResult> {
  // TODO: Replace with real breed identification API
  // Options:
  // 1. Google Cloud Vision API
  // 2. Custom CLIP-based classifier
  // 3. Hugging Face Inference API (e.g., google/vit-base-patch16-224)
  // 4. On-device model via TensorFlow Lite

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Mock: return a random breed with confidence
  const randomBreed = BREED_NAMES[Math.floor(Math.random() * BREED_NAMES.length)];
  const confidence = 0.65 + Math.random() * 0.3; // 65-95%

  return {
    breed: randomBreed,
    confidence: Math.round(confidence * 100) / 100,
    traits: BREED_DATA[randomBreed].traits,
  };
}

export function getAnimalType(breed: string): 'dog' | 'cat' | 'unknown' {
  const data = BREED_DATA[breed];
  return data?.type ?? 'unknown';
}

export function getBreedTraits(breed: string): string[] {
  return BREED_DATA[breed]?.traits ?? [];
}
