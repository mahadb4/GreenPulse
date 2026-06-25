// Shared types for the guided onboarding tour system.

import type { RefObject } from 'react';
import type { View } from 'react-native';

/** A single coach-mark step in a tour. */
export type TourStep = {
  /**
   * The id of the element to spotlight (must match a <TourTarget id="…">).
   * Omit for a centered, full-screen message (e.g. welcome / closing cards).
   */
  targetId?: string;
  title: string;
  text: string;
  /** Optional emoji shown in the tooltip header. */
  icon?: string;
  /** Where to place the tooltip relative to the spotlight. Defaults to 'auto'. */
  placement?: 'auto' | 'top' | 'bottom' | 'center';
  /** Extra space (px) around the highlighted element. Defaults to 8. */
  padding?: number;
  /** Corner radius of the spotlight cutout. Defaults to 18. */
  radius?: number;
};

/** Measured on-screen rectangle (window coordinates). */
export type Rect = { x: number; y: number; w: number; h: number };

export type TargetRef = RefObject<View | null>;

export type OnboardingContextValue = {
  /** Register / unregister a highlightable element. */
  registerTarget: (id: string, ref: TargetRef | null) => void;
  /**
   * Begin a tour. No-ops if the user has already completed / skipped / cancelled
   * this tour before (persisted), or if a tour is already running.
   */
  startTour: (tourId: string, steps: TourStep[]) => void;
  /** Force-show a tour again, ignoring the "seen" flag (e.g. a "Replay tutorial" button). */
  replayTour: (tourId: string, steps: TourStep[]) => void;
  /** Whether a tour is currently on screen. */
  isActive: boolean;
};
