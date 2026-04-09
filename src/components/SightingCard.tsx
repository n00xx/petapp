import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import { formatTimeAgo } from '../services/sharing';
import type { Sighting } from '../types';

interface SightingCardProps {
  sighting: Sighting;
  onPress?: () => void;
}

export function SightingCard({ sighting, onPress }: SightingCardProps) {
  const typeEmoji = sighting.animal_type === 'cat' ? '🐱' : '🐶';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: sighting.photo_url }} style={styles.thumb} />
      <View style={styles.info}>
        <Text style={styles.breed}>
          {typeEmoji} {sighting.breed ?? 'Mascota'}
        </Text>
        <Text style={styles.address} numberOfLines={1}>
          {sighting.address ?? 'Ubicación registrada'}
        </Text>
        <Text style={styles.time}>{formatTimeAgo(sighting.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );
}

// Compact version for map bottom sheet
export function SightingMapCard({ sighting }: { sighting: Sighting }) {
  const typeEmoji = sighting.animal_type === 'cat' ? '🐱' : '🐶';

  return (
    <View style={styles.mapCard}>
      {sighting.photo_url ? (
        <Image source={{ uri: sighting.photo_url }} style={styles.mapThumb} />
      ) : (
        <View style={[styles.mapThumb, styles.placeholderThumb]}>
          <Text style={styles.placeholderEmoji}>{typeEmoji}</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.breed}>{sighting.breed ?? 'Mascota'}</Text>
        <Text style={styles.address} numberOfLines={1}>
          {sighting.address ?? 'Ubicación registrada'}
        </Text>
        <Text style={styles.time}>{formatTimeAgo(sighting.created_at)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  breed: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  address: {
    fontSize: 12,
    color: colors.textMuted,
  },
  time: {
    fontSize: 11,
    color: colors.accent,
    fontWeight: '600',
    marginTop: 2,
  },
  mapCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    gap: spacing.md,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  mapThumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
  placeholderThumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 28,
  },
});
