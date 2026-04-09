import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Linking } from 'react-native';
import { colors, radius, spacing } from '../../src/constants/theme';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🐾</Text>
        </View>
        <Text style={styles.name}>Usuario anónimo</Text>
        <Text style={styles.hint}>Próximamente: crea tu cuenta para guardar tu historial</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Avistamientos</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Reportes</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Reencuentros</Text>
        </View>
      </View>

      <View style={styles.menu}>
        <MenuItem label="Mis avistamientos" emoji="📷" />
        <MenuItem label="Mis reportes" emoji="🚨" />
        <MenuItem label="Notificaciones" emoji="🔔" />
        <MenuItem label="Configuración" emoji="⚙️" />
        <MenuItem
          label="Sobre PetApp"
          emoji="ℹ️"
          onPress={() => {
            // Link to about page or repo
          }}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>PetApp v1.0.0</Text>
        <Text style={styles.footerText}>Hecho con 🧡 en México</Text>
      </View>
    </SafeAreaView>
  );
}

function MenuItem({
  label,
  emoji,
  onPress,
}: {
  label: string;
  emoji: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.menuEmoji}>{emoji}</Text>
      <Text style={styles.menuLabel}>{label}</Text>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: {
    fontSize: 32,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  hint: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.section,
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginHorizontal: spacing.xl,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.accent,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  divider: {
    width: 1,
    backgroundColor: colors.border,
  },
  menu: {
    marginTop: spacing.xxl,
    marginHorizontal: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg - 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
  },
  menuEmoji: {
    fontSize: 18,
    width: 32,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  menuArrow: {
    fontSize: 20,
    color: colors.textLight,
  },
  footer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 2,
  },
  footerText: {
    fontSize: 11,
    color: colors.textLight,
  },
});
