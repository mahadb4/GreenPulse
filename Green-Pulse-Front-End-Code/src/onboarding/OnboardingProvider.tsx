// Guided onboarding tour — professional "spotlight" coach-marks.
//
// Renders a full-screen blurred + dimmed overlay with a transparent cutout
// around the element being explained, plus a tooltip card with Back / Next /
// Skip controls and a step indicator.
//
// New users only: a tour auto-starts once per user; completing, skipping, or
// cancelling it persists a flag (see storage.ts) so it never shows again.

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import {
  OnboardingContextValue,
  Rect,
  TargetRef,
  TourStep,
} from './types';
import { hasSeenTour, markTourSeen, resetTour } from './storage';
import { AppIcon } from '../theme/icons';

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error('useOnboarding must be used within <OnboardingProvider>');
  }
  return ctx;
}

const SCRIM = 'rgba(7,11,20,0.62)'; // dark tint baked over the blur (reliable over WebView/GL)
const ACCENT = '#4ADE80';

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const targets = useRef<Record<string, TargetRef>>({});

  const [active, setActive] = useState(false);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [index, setIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<Rect | null>(null);
  const [dims, setDims] = useState(() => Dimensions.get('window'));
  const tourIdRef = useRef<string | null>(null);

  // Animations
  const fade = useRef(new Animated.Value(0)).current; // overlay + card fade
  const cardSlide = useRef(new Animated.Value(0)).current; // card translateY
  const pulse = useRef(new Animated.Value(0)).current; // spotlight ring pulse

  const registerTarget = useCallback((id: string, ref: TargetRef | null) => {
    if (ref) targets.current[id] = ref;
    else delete targets.current[id];
  }, []);

  // Keep dims fresh on rotation / resize.
  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setDims(window));
    return () => sub.remove();
  }, []);

  // ── Measure the current step's target into a spotlight rect ──────────────
  const measureCurrent = useCallback(
    (stepList: TourStep[], i: number, attempt = 0) => {
      const step = stepList[i];
      if (!step) return;
      if (!step.targetId) {
        setSpotlight(null); // centered card, full blur
        return;
      }
      const ref = targets.current[step.targetId];
      const node = ref?.current as any;
      if (!node || typeof node.measureInWindow !== 'function') {
        // Target not mounted yet — retry briefly, then fall back to centered.
        if (attempt < 8) {
          setTimeout(() => measureCurrent(stepList, i, attempt + 1), 60);
        } else {
          setSpotlight(null);
        }
        return;
      }
      node.measureInWindow((x: number, y: number, w: number, h: number) => {
        if ((w === 0 && h === 0) || x == null) {
          if (attempt < 8) {
            setTimeout(() => measureCurrent(stepList, i, attempt + 1), 60);
          } else {
            setSpotlight(null);
          }
          return;
        }
        const pad = step.padding ?? 8;
        setSpotlight({
          x: x - pad,
          y: y - pad,
          w: w + pad * 2,
          h: h + pad * 2,
        });
      });
    },
    []
  );

  // Re-measure whenever the active step changes.
  useEffect(() => {
    if (!active) return;
    measureCurrent(steps, index);
    // Animate the card in on each step change.
    cardSlide.setValue(14);
    Animated.timing(cardSlide, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [active, index, steps, measureCurrent, cardSlide]);

  // ── Begin / end ──────────────────────────────────────────────────────────
  const beginInternal = useCallback(
    (tourId: string, tourSteps: TourStep[]) => {
      if (active || !tourSteps.length) return;
      tourIdRef.current = tourId;
      setSteps(tourSteps);
      setIndex(0);
      setActive(true);

      fade.setValue(0);
      Animated.timing(fade, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      // Looping pulse for the spotlight ring.
      pulse.setValue(0);
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    },
    [active, fade, pulse]
  );

  const startTour = useCallback(
    (tourId: string, tourSteps: TourStep[]) => {
      hasSeenTour(tourId).then((seen) => {
        if (!seen) beginInternal(tourId, tourSteps);
      });
    },
    [beginInternal]
  );

  const replayTour = useCallback(
    (tourId: string, tourSteps: TourStep[]) => {
      resetTour(tourId).then(() => beginInternal(tourId, tourSteps));
    },
    [beginInternal]
  );

  const finish = useCallback(
    (markSeen: boolean) => {
      const id = tourIdRef.current;
      Animated.timing(fade, {
        toValue: 0,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setActive(false);
        setSpotlight(null);
        setSteps([]);
        setIndex(0);
        pulse.stopAnimation();
      });
      if (markSeen && id) markTourSeen(id); // complete / skip / cancel → never again
    },
    [fade, pulse]
  );

  const next = useCallback(() => {
    setIndex((i) => {
      if (i >= steps.length - 1) {
        finish(true); // completed
        return i;
      }
      return i + 1;
    });
  }, [steps.length, finish]);

  const back = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const ctxValue = useMemo<OnboardingContextValue>(
    () => ({ registerTarget, startTour, replayTour, isActive: active }),
    [registerTarget, startTour, replayTour, active]
  );

  const step = steps[index];
  const isLast = index === steps.length - 1;
  const isFirst = index === 0;

  // ── Derived layout for blur panels + tooltip ────────────────────────────
  const { width: SW, height: SH } = dims;
  const radius = step?.radius ?? 18;

  // Tooltip placement.
  const CARD_MARGIN = 16;
  let cardTop: number | undefined;
  let cardBottom: number | undefined;
  if (!spotlight || step?.placement === 'center') {
    cardTop = undefined;
    cardBottom = undefined; // vertically centered via flex
  } else {
    const spaceBelow = SH - (spotlight.y + spotlight.h);
    const spaceAbove = spotlight.y;
    const placeBelow =
      step?.placement === 'bottom' ||
      (step?.placement !== 'top' && spaceBelow >= Math.min(spaceAbove, 240));
    if (placeBelow) {
      cardTop = spotlight.y + spotlight.h + 16;
    } else {
      cardBottom = SH - spotlight.y + 16;
    }
  }
  const centered = !spotlight || step?.placement === 'center';

  return (
    <OnboardingContext.Provider value={ctxValue}>
      {children}
      <Modal visible={active} transparent animationType="none" onRequestClose={() => finish(true)} statusBarTranslucent>
        {step && (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>
            {/* ── Blur + dim layer (4 panels around the cutout, or full screen) ── */}
            {spotlight ? (
              <>
                <DimPanel style={{ left: 0, top: 0, right: 0, height: Math.max(0, spotlight.y) }} />
                <DimPanel
                  style={{ left: 0, top: spotlight.y + spotlight.h, right: 0, bottom: 0 }}
                />
                <DimPanel
                  style={{ left: 0, top: spotlight.y, width: Math.max(0, spotlight.x), height: spotlight.h }}
                />
                <DimPanel
                  style={{
                    left: spotlight.x + spotlight.w,
                    top: spotlight.y,
                    right: 0,
                    height: spotlight.h,
                  }}
                />

                {/* Pulsing highlight ring around the focused element */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.ring,
                    {
                      left: spotlight.x,
                      top: spotlight.y,
                      width: spotlight.w,
                      height: spotlight.h,
                      borderRadius: radius,
                      opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
                      transform: [
                        { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
                      ],
                    },
                  ]}
                />
              </>
            ) : (
              <DimPanel style={StyleSheet.absoluteFillObject} />
            )}

            {/* ── Tooltip card ── */}
            <View
              pointerEvents="box-none"
              style={[
                StyleSheet.absoluteFill,
                centered && { alignItems: 'center', justifyContent: 'center', padding: 24 },
              ]}
            >
              <Animated.View
                style={[
                  styles.card,
                  centered
                    ? { maxWidth: 360, width: '100%' }
                    : {
                        position: 'absolute',
                        left: CARD_MARGIN,
                        right: CARD_MARGIN,
                        ...(cardTop != null ? { top: cardTop } : {}),
                        ...(cardBottom != null ? { bottom: cardBottom } : {}),
                      },
                  { transform: [{ translateY: cardSlide }] },
                ]}
              >
                <View style={styles.cardHeader}>
                  {!!step.icon && <AppIcon name={step.icon} size={24} color={ACCENT} style={styles.cardIcon} />}
                  <Text style={styles.cardTitle}>{step.title}</Text>
                </View>
                <Text style={styles.cardText}>{step.text}</Text>

                {/* Step dots */}
                <View style={styles.dotsRow}>
                  {steps.map((_, i) => (
                    <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
                  ))}
                </View>

                {/* Controls */}
                <View style={styles.controls}>
                  <TouchableOpacity onPress={() => finish(true)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Text style={styles.skip}>Skip</Text>
                  </TouchableOpacity>

                  <View style={styles.rightControls}>
                    {!isFirst && (
                      <TouchableOpacity style={styles.backBtn} onPress={back} activeOpacity={0.85}>
                        <Text style={styles.backText}>Back</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.nextBtn} onPress={next} activeOpacity={0.85}>
                      <Text style={styles.nextText}>{isLast ? "Let's go!" : 'Next'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Animated.View>
            </View>
          </Animated.View>
        )}
      </Modal>
    </OnboardingContext.Provider>
  );
}

// A single blurred + dimmed panel. The dark scrim child guarantees a visible
// focus effect even where platform blur can't sample (e.g. over a WebView).
function DimPanel({ style }: { style: any }) {
  return (
    <BlurView
      intensity={Platform.OS === 'android' ? 18 : 28}
      tint="dark"
      style={[styles.panel, style]}
    >
      <View style={styles.scrim} />
    </BlurView>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', overflow: 'hidden' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: SCRIM },

  ring: {
    position: 'absolute',
    borderWidth: 2.5,
    borderColor: ACCENT,
    backgroundColor: 'transparent',
    ...Platform.select({
      web: { boxShadow: '0 0 18px rgba(74,222,128,0.65)' },
      default: {
        shadowColor: ACCENT,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 12,
        elevation: 8,
      },
    }),
  },

  card: {
    backgroundColor: '#0f1729',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.28)',
    ...Platform.select({
      web: { boxShadow: '0 18px 48px rgba(0,0,0,0.45)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 20,
      },
    }),
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  cardIcon: { marginRight: 10 },
  cardTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '900', flex: 1, letterSpacing: -0.3 },
  cardText: { color: '#c3d1e0', fontSize: 14.5, lineHeight: 21, fontWeight: '500' },

  dotsRow: { flexDirection: 'row', gap: 6, marginTop: 16, marginBottom: 16 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)' },
  dotActive: { backgroundColor: ACCENT, width: 20 },

  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { color: '#8294a8', fontSize: 14, fontWeight: '700' },
  rightControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.08)' },
  backText: { color: '#c3d1e0', fontSize: 14, fontWeight: '800' },
  nextBtn: {
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: '#16A34A',
  },
  nextText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
});
