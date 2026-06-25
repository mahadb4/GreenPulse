// Wraps any UI element so the onboarding overlay can measure and spotlight it.
// Usage:  <TourTarget id="points-badge">{...}</TourTarget>

import React, { useEffect, useRef } from 'react';
import { View, ViewProps } from 'react-native';
import { useOnboarding } from './OnboardingProvider';

type Props = ViewProps & {
  id: string;
  children: React.ReactNode;
};

export default function TourTarget({ id, children, style, ...rest }: Props) {
  const { registerTarget } = useOnboarding();
  const ref = useRef<View>(null);

  useEffect(() => {
    registerTarget(id, ref);
    return () => registerTarget(id, null);
  }, [id, registerTarget]);

  return (
    // collapsable={false} guarantees a native view exists to measure on Android.
    <View ref={ref} collapsable={false} style={style} {...rest}>
      {children}
    </View>
  );
}
