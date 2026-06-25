import React from 'react';
import { View, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import FloatingScanButton from '../components/FloatingScanButton';

// Import Screens
// SplashScreen intentionally removed — WelcomeScreen is the first screen
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import LoginScreen from '../screens/onboarding/LoginScreen';
import NicknameScreen from '../screens/onboarding/NicknameScreen';
import StudentInfoScreen from '../screens/onboarding/StudentInfoScreen';
import OtpScreen from '../screens/consent/OtpScreen';
import VpcGateScreen from '../screens/onboarding/VpcGateScreen';
import DataReviewScreen from '../screens/consent/DataReviewScreen';
import ParentAuthScreen from '../screens/consent/ParentAuthScreen';
import ConsentSuccessScreen from '../screens/consent/ConsentSuccessScreen';
import ZaraIntroScreen from '../screens/onboarding/ZaraIntroScreen';

import GardenScreen from '../screens/main/GardenScreen';
import WorldScreen from '../screens/main/WorldScreen';
import LeaderboardScreen from '../screens/main/LeaderboardScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import CameraScreen from '../screens/main/CameraScreen';
import PhotoPreviewScreen from '../screens/main/PhotoPreviewScreen';
import ProcessingScreen from '../screens/main/ProcessingScreen';
import ActionSuccessScreen from '../screens/main/ActionSuccessScreen';
import ActionRetryScreen from '../screens/main/ActionRetryScreen';
import ActionDetailScreen from '../screens/main/ActionDetailScreen';
import LevelUpScreen from '../screens/main/LevelUpScreen';

import ParentDashboardScreen from '../screens/parent/ParentDashboardScreen';

import AlertsScreen from '../screens/main/AlertsScreen';
import OfflineErrorScreen from '../screens/errors/OfflineErrorScreen';
import PermissionErrorScreen from '../screens/errors/PermissionErrorScreen';
import AnalysisErrorScreen from '../screens/errors/AnalysisErrorScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Smooth, GPU-accelerated screen transitions shared across the whole stack.
// SlideFromRightIOS is the cleanest cross-platform feel; the tuned timing
// specs keep the slide quick (no sluggish default spring) while gestures let
// users swipe back. `detachPreviousScreen: false` avoids a white flash when a
// new screen slides in over the one behind it.
const SMOOTH_TRANSITION = {
  ...TransitionPresets.SlideFromRightIOS,
  gestureEnabled: true,
  detachPreviousScreen: false,
  transitionSpec: {
    open: {
      animation: 'timing' as const,
      config: { duration: 300, easing: Easing.out(Easing.poly(4)) },
    },
    close: {
      animation: 'timing' as const,
      config: { duration: 250, easing: Easing.in(Easing.poly(4)) },
    },
  },
};

// Maps each tab to its Ionicons glyph. Filled variant when focused,
// outline when inactive — the standard production-grade tab-bar pattern.
const TAB_ICONS: Record<
  string,
  { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }
> = {
  World: { active: 'earth', inactive: 'earth-outline' },
  Garden: { active: 'leaf', inactive: 'leaf-outline' },
  Actions: { active: 'checkmark-done-circle', inactive: 'checkmark-done-circle-outline' },
  Leaderboard: { active: 'trophy', inactive: 'trophy-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

function MainTabNavigator() {
  return (
    <View style={{ flex: 1 }}>
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#006e09',
        tabBarInactiveTintColor: '#68756B',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#EEF2EA',
          height: 60,
          paddingBottom: 8,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const icons = TAB_ICONS[route.name];
          const name = focused ? icons.active : icons.inactive;
          return <Ionicons name={name} size={size ?? 24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="World" component={WorldScreen} />
      <Tab.Screen name="Garden" component={GardenScreen} />
      <Tab.Screen name="Actions" component={ActionDetailScreen} />
      <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
    <FloatingScanButton />
    </View>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#F0FFF4' },
        ...SMOOTH_TRANSITION,
      }}
      initialRouteName="Welcome"
    >
      {/* Onboarding Flow — WelcomeScreen is the entry point (no splash) */}
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="StudentInfo" component={StudentInfoScreen} />
      <Stack.Screen name="Nickname" component={NicknameScreen} />
      <Stack.Screen name="VpcGate" component={VpcGateScreen} />
      <Stack.Screen name="Otp" component={OtpScreen} />
      <Stack.Screen name="DataReview" component={DataReviewScreen} />
      <Stack.Screen name="ParentAuth" component={ParentAuthScreen} />
      <Stack.Screen name="ConsentSuccess" component={ConsentSuccessScreen} />
      <Stack.Screen name="ZaraIntro" component={ZaraIntroScreen} />

      {/* Main Flow (Tabs) — fade in so entering the app doesn't feel like a
          jarring sideways push after onboarding/login. */}
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={TransitionPresets.FadeFromBottomAndroid}
      />

      {/* Action Flow */}

      <Stack.Screen
        name="Camera"
        component={CameraScreen}
        options={TransitionPresets.ModalSlideFromBottomIOS}
      />
      <Stack.Screen name="PhotoPreview" component={PhotoPreviewScreen} />
      {/* Result screens cross-fade — feels like a state change on the same
          flow rather than navigating to a separate page. */}
      <Stack.Screen
        name="Processing"
        component={ProcessingScreen}
        options={{ ...TransitionPresets.FadeFromBottomAndroid, gestureEnabled: false }}
      />
      <Stack.Screen
        name="ActionSuccess"
        component={ActionSuccessScreen}
        options={{ ...TransitionPresets.FadeFromBottomAndroid, gestureEnabled: false }}
      />
      <Stack.Screen name="ActionRetry" component={ActionRetryScreen} />
      <Stack.Screen
        name="LevelUp"
        component={LevelUpScreen}
        options={{ ...TransitionPresets.FadeFromBottomAndroid, gestureEnabled: false }}
      />

      {/* Parent Flow */}
      <Stack.Screen name="ParentDashboard" component={ParentDashboardScreen} />

      {/* Alerts / Notifications */}
      <Stack.Screen name="Alerts" component={AlertsScreen} />

      {/* Error Flow */}
      <Stack.Screen name="OfflineError" component={OfflineErrorScreen} />
      <Stack.Screen name="PermissionError" component={PermissionErrorScreen} />
      <Stack.Screen name="AnalysisError" component={AnalysisErrorScreen} />
    </Stack.Navigator>
  );
}
