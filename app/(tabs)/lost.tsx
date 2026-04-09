import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, radius, spacing } from '../../src/constants/theme';
import { useLocation } from '../../src/hooks/useLocation';
import { searchMatches, reportLostPet } from '../../src/services/lostPets';
import { shareLostPetAlert } from '../../src/services/sharing';
import { formatTimeAgo } from '../../src/services/sharing';
import type { SightingMatch, LostPet } from '../../src/types';

type Screen = 'home' | 'search' | 'results' | 'report';

export default function LostScreen() {
  const [screen, setScreen] = useState<Screen>('home');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [matches, setMatches] = useState<SightingMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [petName, setPetName] = useState('');
  const [petBreed, setPetBreed] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const { location, address } = useLocation();

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      return result.assets[0].uri;
    }
    return null;
  }

  async function handleSearch() {
    const uri = await pickPhoto();
    if (!uri) return;

    setScreen('search');
    setSearching(true);

    try {
      const results = await searchMatches(uri, location, 5);
      setMatches(results);
      setScreen('results');
    } catch {
      setScreen('home');
    } finally {
      setSearching(false);
    }
  }

  async function handleReport() {
    if (!photoUri || !petName.trim()) return;
    setReporting(true);

    try {
      const pet = await reportLostPet({
        photoUri,
        name: petName.trim(),
        breed: petBreed.trim() || null,
        animalType: 'dog',
        description: description.trim() || null,
        lastSeenLocation: location,
        lastSeenAddress: address,
        contactPhone: contactPhone.trim() || null,
      });
      shareLostPetAlert(pet);
      resetState();
    } catch {
      // Report failed
    } finally {
      setReporting(false);
    }
  }

  function resetState() {
    setScreen('home');
    setPhotoUri(null);
    setMatches([]);
    setPetName('');
    setPetBreed('');
    setContactPhone('');
    setDescription('');
  }

  // Home screen
  if (screen === 'home') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Mascotas perdidas</Text>
          <Text style={styles.subtitle}>Busca o reporta una mascota perdida</Text>
        </View>

        <View style={styles.actions}>
          {/* Search by photo */}
          <TouchableOpacity style={styles.searchCard} onPress={handleSearch}>
            <Text style={styles.searchEmoji}>🔍</Text>
            <Text style={styles.searchTitle}>Buscar mi mascota</Text>
            <Text style={styles.searchDesc}>
              Sube una foto y encontraremos coincidencias en avistamientos recientes
            </Text>
            <View style={styles.searchCta}>
              <Text style={styles.searchCtaText}>Subir foto</Text>
            </View>
          </TouchableOpacity>

          {/* Report lost pet */}
          <TouchableOpacity
            style={styles.reportCard}
            onPress={async () => {
              const uri = await pickPhoto();
              if (uri) {
                setPhotoUri(uri);
                setScreen('report');
              }
            }}
          >
            <Text style={styles.reportEmoji}>🚨</Text>
            <Text style={styles.reportTitle}>Reportar mascota perdida</Text>
            <Text style={styles.reportDesc}>
              Crea una alerta para que tu comunidad te ayude a buscar
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Searching state
  if (screen === 'search') {
    return (
      <SafeAreaView style={styles.centered}>
        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.searchingImage} />
        )}
        <ActivityIndicator size="large" color={colors.lost} />
        <Text style={styles.searchingText}>Buscando coincidencias...</Text>
        <Text style={styles.searchingHint}>
          Comparando con avistamientos recientes en tu zona
        </Text>
      </SafeAreaView>
    );
  }

  // Results screen
  if (screen === 'results') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.resultsHeader}>
          <TouchableOpacity onPress={resetState}>
            <Text style={styles.backText}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.resultsTitle}>
            {matches.length} coincidencias
          </Text>
        </View>

        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.resultPhoto} />
        )}

        <View style={styles.resultsBanner}>
          <Text style={styles.bannerText}>
            Resultados ordenados por similitud visual + cercanía
          </Text>
        </View>

        <ScrollView style={styles.resultsList} contentContainerStyle={{ paddingBottom: 100 }}>
          {matches.map((match, i) => {
            const pct = Math.round(match.similarity_score * 100);
            const dist = match.distance_km.toFixed(1);
            return (
              <View key={match.sighting.id ?? i} style={styles.matchCard}>
                {match.sighting.photo_url ? (
                  <Image
                    source={{ uri: match.sighting.photo_url }}
                    style={styles.matchThumb}
                  />
                ) : (
                  <View style={[styles.matchThumb, styles.matchPlaceholder]}>
                    <Text style={{ fontSize: 28 }}>🐾</Text>
                  </View>
                )}
                <View style={styles.matchInfo}>
                  <Text style={styles.matchAddress}>
                    {match.sighting.address ?? 'Ubicación registrada'}
                  </Text>
                  <Text style={styles.matchMeta}>
                    {formatTimeAgo(match.sighting.created_at)} · {dist}km
                  </Text>
                  <Text
                    style={[
                      styles.matchScore,
                      pct >= 85 && styles.matchScoreHigh,
                    ]}
                  >
                    {pct}% coincidencia
                  </Text>
                </View>
              </View>
            );
          })}

          {matches.length === 0 && (
            <View style={styles.noResults}>
              <Text style={styles.noResultsEmoji}>😿</Text>
              <Text style={styles.noResultsText}>
                No encontramos coincidencias aún. Reporta a tu mascota como
                perdida para que la comunidad te ayude.
              </Text>
              <TouchableOpacity
                style={styles.reportButton}
                onPress={() => setScreen('report')}
              >
                <Text style={styles.reportButtonText}>
                  Reportar como perdida
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Report form
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.formScroll}>
          <View style={styles.formHeader}>
            <TouchableOpacity onPress={resetState}>
              <Text style={styles.backText}>← Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.formTitle}>Reportar mascota perdida</Text>
          </View>

          {photoUri && (
            <Image source={{ uri: photoUri }} style={styles.formPhoto} />
          )}

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nombre de la mascota *</Text>
              <TextInput
                style={styles.input}
                value={petName}
                onChangeText={setPetName}
                placeholder="Ej: Max, Luna..."
                placeholderTextColor={colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Raza (opcional)</Text>
              <TextInput
                style={styles.input}
                value={petBreed}
                onChangeText={setPetBreed}
                placeholder="Ej: Golden Retriever, Criollo..."
                placeholderTextColor={colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Teléfono de contacto</Text>
              <TextInput
                style={styles.input}
                value={contactPhone}
                onChangeText={setContactPhone}
                placeholder="Ej: 55 1234 5678"
                placeholderTextColor={colors.textLight}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Características especiales, collar, comportamiento..."
                placeholderTextColor={colors.textLight}
                multiline
                numberOfLines={3}
              />
            </View>

            {address && (
              <View style={styles.locationBanner}>
                <Text style={styles.locationLabel}>📍 Última ubicación:</Text>
                <Text style={styles.locationValue}>{address}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.submitButton,
                (!petName.trim() || reporting) && styles.submitDisabled,
              ]}
              onPress={handleReport}
              disabled={!petName.trim() || reporting}
            >
              <Text style={styles.submitText}>
                {reporting ? 'Reportando...' : '🚨 Reportar y compartir en WhatsApp'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.section,
    gap: spacing.lg,
  },
  header: {
    padding: spacing.xl,
    paddingTop: spacing.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.lost,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  actions: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  searchCard: {
    backgroundColor: colors.lostLight,
    borderRadius: radius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 2,
    borderColor: colors.lost,
    borderStyle: 'dashed',
  },
  searchEmoji: { fontSize: 40 },
  searchTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  searchDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  searchCta: {
    backgroundColor: colors.lost,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.full,
    marginTop: spacing.sm,
  },
  searchCtaText: { color: colors.white, fontWeight: '600', fontSize: 14 },
  reportCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reportEmoji: { fontSize: 32 },
  reportTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  reportDesc: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  searchingImage: {
    width: 120,
    height: 120,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  searchingText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.lost,
  },
  searchingHint: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  resultsHeader: {
    padding: spacing.xl,
    gap: spacing.sm,
  },
  backText: {
    fontSize: 14,
    color: colors.accent,
    fontWeight: '500',
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  resultPhoto: {
    height: 100,
    marginHorizontal: spacing.xl,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  resultsBanner: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    marginBottom: spacing.md,
  },
  bannerText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  resultsList: {
    paddingHorizontal: spacing.xl,
  },
  matchCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    marginBottom: spacing.sm + 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  matchThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm + 2,
    backgroundColor: colors.border,
  },
  matchPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  matchAddress: { fontSize: 13, fontWeight: '500', color: colors.text },
  matchMeta: { fontSize: 11, color: colors.textMuted },
  matchScore: { fontSize: 11, fontWeight: '700', color: colors.success, marginTop: 2 },
  matchScoreHigh: { color: colors.accent },
  noResults: {
    alignItems: 'center',
    paddingVertical: spacing.section,
    gap: spacing.md,
  },
  noResultsEmoji: { fontSize: 48 },
  noResultsText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  reportButton: {
    backgroundColor: colors.lost,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.full,
  },
  reportButtonText: { color: colors.white, fontWeight: '600' },
  formHeader: {
    padding: spacing.xl,
    gap: spacing.sm,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.lost,
  },
  formPhoto: {
    height: 160,
    marginHorizontal: spacing.xl,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  formScroll: {
    paddingBottom: 120,
  },
  form: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  inputGroup: {
    gap: spacing.xs + 2,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
  },
  locationBanner: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.sm,
    gap: 2,
  },
  locationLabel: { fontSize: 11, color: colors.textMuted },
  locationValue: { fontSize: 13, color: colors.text, fontWeight: '500' },
  submitButton: {
    backgroundColor: colors.lost,
    paddingVertical: 14,
    borderRadius: radius.full,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: colors.white, fontSize: 15, fontWeight: '600' },
});
