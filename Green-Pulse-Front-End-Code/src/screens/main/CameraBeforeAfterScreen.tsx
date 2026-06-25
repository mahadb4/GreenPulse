import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar,
  Image, ScrollView, Alert, Platform, ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import BrandHeader from '../../components/BrandHeader';
import { AppIcon } from '../../theme/icons';

// Live before/after capture for litter pickup. Photos MUST be taken with the
// in-app camera (no gallery upload) so users can't submit downloaded images —
// the same anti-cheat rule the main CameraScreen enforces.
export default function CameraBeforeAfterScreen({ navigation, route }: any) {
  const { actionType = 'pick_litter', points = 15 } = route.params || {};
  const [beforeUri, setBeforeUri] = useState<string | null>(null);
  const [afterUri, setAfterUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState<'before' | 'after' | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const openCamera = async (target: 'before' | 'after') => {
    // Ensure camera permission before showing the capture overlay.
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          'Camera Access Needed',
          'Photos must be taken live with the camera to earn rewards. Please enable camera access in Settings.'
        );
        return;
      }
    }
    setCapturing(target);
  };

  const handleShutter = async () => {
    if (isCapturing || !cameraRef.current || !capturing) return;
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        base64: false,
        exif: false,
      });
      if (photo) {
        if (capturing === 'before') setBeforeUri(photo.uri);
        else setAfterUri(photo.uri);
      }
      setCapturing(null);
    } catch (err) {
      console.error('[CameraBeforeAfter] capture error:', err);
      Alert.alert('Capture Failed', 'Could not take photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleContinue = () => {
    if (!beforeUri || !afterUri) {
      Alert.alert('Both Photos Required', 'Please capture both a before and after photo for litter pickup verification.');
      return;
    }
    // Navigate to PhotoPreview using the "after" photo (the cleaner scene)
    navigation.navigate('PhotoPreview', { photoUri: afterUri, actionType, points });
  };

  // ─── Live Camera Capture Overlay ─────────────────────────────────────────────
  if (capturing) {
    return (
      <View style={styles.cameraContainer}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" autofocus="on" />
        <SafeAreaView style={styles.cameraOverlay}>
          <View style={styles.cameraTopBar}>
            <TouchableOpacity style={styles.cameraIconButton} onPress={() => setCapturing(null)}>
              <AppIcon name="close" size={18} color="#A7F3D0" />
            </TouchableOpacity>
            <View style={styles.captureBadge}>
              <Text style={styles.captureBadgeText}>{capturing === 'before' ? 'BEFORE PHOTO' : 'AFTER PHOTO'}</Text>
            </View>
            <View style={styles.cameraIconButton} />
          </View>

          <View style={styles.cameraBottomBar}>
            <Text style={styles.cameraHint}>
              {capturing === 'before' ? 'Capture the litter before cleanup' : 'Capture the cleaned-up scene'}
            </Text>
            <TouchableOpacity
              style={[styles.shutterButton, isCapturing && { opacity: 0.6 }]}
              onPress={handleShutter}
              disabled={isCapturing}
              activeOpacity={0.8}
            >
              {isCapturing ? (
                <ActivityIndicator size="large" color="#4ADE80" />
              ) : (
                <View style={styles.shutterInner} />
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ─── Before/After Selection Screen ───────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0FFF4" />
      <BrandHeader transparent={true} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Before & After</Text>
        <Text style={styles.subtitle}>For litter pickup, take a before and after photo with the camera so Zara can verify your action.</Text>

        {/* Before */}
        <TouchableOpacity
          style={styles.photoBox}
          onPress={() => openCamera('before')}
          activeOpacity={0.8}
        >
          {beforeUri ? (
            <Image source={{ uri: beforeUri }} style={styles.photo} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <AppIcon name="camera" size={40} color="#14532D" style={styles.placeholderIcon} />
              <Text style={styles.placeholderLabel}>BEFORE</Text>
              <Text style={styles.placeholderHint}>Tap to take before photo</Text>
            </View>
          )}
          {beforeUri && <View style={styles.overlay}><Text style={styles.overlayLabel}>BEFORE</Text></View>}
        </TouchableOpacity>

        {/* After */}
        <TouchableOpacity
          style={styles.photoBox}
          onPress={() => openCamera('after')}
          activeOpacity={0.8}
        >
          {afterUri ? (
            <Image source={{ uri: afterUri }} style={styles.photo} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <AppIcon name="robot-happy" size={40} color="#14532D" style={styles.placeholderIcon} />
              <Text style={styles.placeholderLabel}>AFTER (AI SCANNED)</Text>
              <Text style={styles.placeholderHint}>Tap to take after photo</Text>
            </View>
          )}
          {afterUri && <View style={styles.overlay}><Text style={styles.overlayLabel}>AFTER</Text></View>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.continueBtn, (!beforeUri || !afterUri) && styles.continueBtnDisabled]}
          onPress={handleContinue}
          disabled={!beforeUri || !afterUri}
        >
          <Text style={styles.continueBtnText}>Continue</Text>
          <AppIcon name="arrow-right" size={16} color="#FFFFFF" style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FFF4' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '900', color: '#14532D', letterSpacing: -0.5, marginBottom: 6, marginTop: 8 },
  subtitle: { fontSize: 14, color: '#166534', lineHeight: 20, marginBottom: 20, opacity: 0.85 },
  photoBox: {
    width: '100%', height: 200, borderRadius: 24, overflow: 'hidden',
    backgroundColor: '#FFFFFF', marginBottom: 16,
    alignItems: 'center', justifyContent: 'center',
    ...Platform.select({
      web: { boxShadow: '0 8px 24px rgba(20,83,45,0.05)' },
      default: { shadowColor: '#14532D', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 3 },
    }),
  },
  photo: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  placeholderIcon: { fontSize: 40, opacity: 0.8 },
  placeholderLabel: { fontSize: 14, fontWeight: '900', color: '#14532D', letterSpacing: 1 },
  placeholderHint: { fontSize: 12, color: '#166534', opacity: 0.7 },
  overlay: {
    position: 'absolute', top: 12, left: 12,
    backgroundColor: 'rgba(20,83,45,0.85)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(74, 222, 128, 0.4)',
  },
  overlayLabel: { fontSize: 12, fontWeight: '900', color: '#FFFFFF', letterSpacing: 1 },
  continueBtn: {
    height: 60, flexDirection: 'row', justifyContent: 'center', borderRadius: 30, backgroundColor: '#14532D',
    alignItems: 'center', marginTop: 12,
    ...Platform.select({
      web: { boxShadow: '0 8px 24px rgba(20,83,45,0.2)' },
      default: { shadowColor: '#14532D', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 6 },
    }),
  },
  continueBtnDisabled: { backgroundColor: '#9CA3AF' },
  continueBtnText: { fontSize: 16, fontWeight: '900', color: '#FFFFFF' },

  // ── Live Camera Overlay ──
  cameraContainer: { flex: 1, backgroundColor: '#171d14' },
  cameraOverlay: { flex: 1, justifyContent: 'space-between' },
  cameraTopBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingTop: 16,
  },
  cameraIconButton: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(20, 83, 45, 0.8)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(74, 222, 128, 0.4)',
  },
  captureBadge: {
    backgroundColor: 'rgba(20, 83, 45, 0.7)', paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(74, 222, 128, 0.5)',
  },
  captureBadgeText: { color: '#4ADE80', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  cameraBottomBar: { alignItems: 'center', paddingBottom: 32, gap: 16 },
  cameraHint: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '600' },
  shutterButton: {
    width: 84, height: 84, borderRadius: 42, borderWidth: 4,
    borderColor: 'rgba(74, 222, 128, 0.5)',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  shutterInner: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFFFFF',
  },
});
