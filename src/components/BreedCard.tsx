import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import type { BreedResult } from '../types';

interface BreedCardProps {
  result: BreedResult;
  onShare?: () => void;
}

export function BreedCard({ result, onShare }: BreedCardProps) {
  const pct = Math.round(result.confidence * 100);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.breed}>{result.breed}</Text>
          <Text style={styles.label}>Raza detectada</Text>
        </View>
        {onShare && (
          <TouchableOpacity onPress={onShare} style={styles.shareButton}>
            <Text style={styles.shareText}>Compartir</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.confidenceRow}>
        <View style={styles.confidenceBar}>
          <View style={[styles.confidenceFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.confidenceText}>{pct}%</Text>
      </View>

      <View style={styles.traits}>
        {result.traits.map((trait) => (
          <View key={trait} style={styles.traitPill}>
            <Text style={styles.traitText}>{trait}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 250, 245, 0.95)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  breed: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  shareButton: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  shareText: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: '600',
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  confidenceBar: {
    flex: 1,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 3,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
    width: 36,
    textAlign: 'right',
  },
  traits: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  traitPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  traitText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
