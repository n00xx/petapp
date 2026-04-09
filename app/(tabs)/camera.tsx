import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { colors, radius, spacing } from '../../src/constants/theme';
import { BreedCard } from '../../src/components/BreedCard';
import { identifyBreed, getAnimalType } from '../../src/services/breed';
import { createSighting } from '../../src/services/sightings';
import { shareBreedResult } from '../../src/services/sharing';
import { useLocation } from '../../src/hooks/useLocation';
import type { BreedResult } from '../../src/types';

type ScreenState = 'camera' | 'analyzing' | 'result';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<ScreenState>('camera');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [breedResult, setBreedResult] = useState<BreedResult | null>(null);
  const [saving, setSaving] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const { location, address, hasPermission: hasLocation } = useLocation();

  async function takePhoto() {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
    if (photo) {
      processPhoto(photo.uri);
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      processPhoto(result.assets[0].uri);
    }
  }

  async function processPhoto(uri: string) {
    setPhotoUri(uri);
    setState('analyzing');

    try {
      const result = await identifyBreed(uri);
      setBreedResult(result);
      setState('result');
    } catch {
      setState('camera');
    }
  }

  async function saveSighting() {
    if (!photoUri || !breedResult) return;
    setSaving(true);

    try {
      await createSighting({
        photoUri,
        breed: breedResult.breed,
        breedConfidence: breedResult.confidence,
        animalType: getAnimalType(breedResult.breed),
        location,
        address,
      });
    } catch {
      // Save failed — sighting still stored locally for retry
    } finally {
      setSaving(false);
      resetCamera();
    }
  }

  function resetCamera() {
    setPhotoUri(null);
    setBreedResult(null);
    setState('camera');
  }

  // Permission not granted yet
  if (!permission?.granted) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.permissionTitle}>Cámara necesaria</Text>
        <Text style={styles.permissionText}>
          PetApp necesita acceso a tu cámara para fotografiar mascotas e identificar razas.
        </Text>
        <TouchableOpacity style={styles.primaryButton} onPress={requestPermission}>
          <Text style={styles.primaryButtonText}>Permitir cámara</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Analyzing state
  if (state === 'analyzing') {
    return (
      <SafeAreaView style={styles.centered}>
        {photoUri && <Image source={{ uri: photoUri }} style={styles.previewImage} />}
        <View style={styles.analyzingOverlay}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.analyzingText}>Identificando raza...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Result state
  if (state === 'result' && breedResult && photoUri) {
    return (
      <SafeAreaView style={styles.resultContainer}>
        <Image source={{ uri: photoUri }} style={styles.resultImage} />
        <View style={styles.resultOverlay}>
          <BreedCard
            result={breedResult}
            onShare={() => shareBreedResult(breedResult.breed, breedResult.confidence)}
          />
          <View style={styles.resultActions}>
            <TouchableOpacity
              style={[styles.primaryButton, saving && styles.buttonDisabled]}
              onPress={saveSighting}
              disabled={saving}
            >
              <Text style={styles.primaryButtonText}>
                {saving ? 'Guardando...' : 'Guardar avistamiento 📍'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={resetCamera}>
              <Text style={styles.secondaryButtonText}>Tomar otra foto</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Camera viewfinder
  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back">
        <SafeAreaView style={styles.cameraOverlay}>
          {/* Top bar */}
          <View style={styles.topBar}>
            {hasLocation && (
              <View style={styles.gpsPill}>
                <Text style={styles.gpsText}>📍 GPS activo</Text>
              </View>
            )}
            {address && (
              <View style={styles.locationPill}>
                <Text style={styles.locationText} numberOfLines={1}>{address}</Text>
              </View>
            )}
          </View>

          {/* Viewfinder guide */}
          <View style={styles.viewfinderGuide}>
            <Text style={styles.guideText}>Enfoca a la mascota</Text>
          </View>

          {/* Bottom controls */}
          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.galleryButton} onPress={pickFromGallery}>
              <Text style={styles.galleryIcon}>🖼️</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
              <View style={styles.captureInner} />
            </TouchableOpacity>

            <View style={styles.galleryButton} />
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.camera,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  gpsPill: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  gpsText: {
    color: '#7ec87e',
    fontSize: 11,
    fontWeight: '600',
  },
  locationPill: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    flex: 1,
  },
  locationText: {
    color: 'white',
    fontSize: 11,
  },
  viewfinderGuide: {
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    paddingHorizontal: 60,
    paddingVertical: 40,
  },
  guideText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  galleryButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryIcon: {
    fontSize: 22,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'white',
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.section,
    gap: spacing.lg,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  permissionText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  previewImage: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
  },
  analyzingOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  analyzingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    flex: 1,
    backgroundColor: colors.camera,
  },
  resultImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  resultOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    paddingBottom: spacing.section + 20,
    gap: spacing.lg,
  },
  resultActions: {
    gap: spacing.sm,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: radius.full,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: 'white',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
