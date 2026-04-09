import { Linking, Share } from 'react-native';
import type { LostPet, Sighting } from '../types';

export function shareToWhatsApp(message: string): void {
  const encoded = encodeURIComponent(message);
  Linking.openURL(`whatsapp://send?text=${encoded}`).catch(() => {
    // WhatsApp not installed, fall back to system share
    Share.share({ message });
  });
}

export function shareLostPetAlert(pet: LostPet): void {
  const message =
    `🚨 MASCOTA PERDIDA 🚨\n\n` +
    `Nombre: ${pet.name}\n` +
    `Raza: ${pet.breed ?? 'Desconocida'}\n` +
    `Última vez visto: ${pet.last_seen_address ?? 'Ver ubicación en la app'}\n` +
    `${pet.description ? `Descripción: ${pet.description}\n` : ''}` +
    `${pet.contact_phone ? `Contacto: ${pet.contact_phone}\n` : ''}` +
    `\nSi lo ves, por favor reporta en PetApp 🐾`;

  shareToWhatsApp(message);
}

export function shareBreedResult(breed: string, confidence: number): void {
  const pct = Math.round(confidence * 100);
  const message =
    `🐾 PetApp identificó esta mascota:\n\n` +
    `Raza: ${breed} (${pct}% confianza)\n\n` +
    `¡Descarga PetApp para identificar razas y ayudar a encontrar mascotas perdidas!`;

  Share.share({ message });
}

export function shareSighting(sighting: Sighting): void {
  const message =
    `🐾 Avistamiento en PetApp\n\n` +
    `${sighting.breed ?? 'Mascota'} visto en ${sighting.address ?? 'tu zona'}\n` +
    `${formatTimeAgo(sighting.created_at)}`;

  Share.share({ message });
}

export function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Ahora mismo';
  if (diffMin < 60) return `Hace ${diffMin} minutos`;

  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `Hace ${diffHrs} horas`;

  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return 'Ayer';
  return `Hace ${diffDays} días`;
}
