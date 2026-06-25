// Tour definitions. Each tour has a stable id (used as the "seen" key) and an
// ordered list of steps. targetId values must match <TourTarget id="…"> tags.

import { TourStep } from './types';

/** Bump the version suffix to re-show this tour to everyone after big changes. */
export const WORLD_TOUR_ID = 'world_v1';

export const WORLD_TOUR_STEPS: TourStep[] = [
  {
    title: 'Welcome to GreenPulse!',
    text: "This is your very own world — and right now it's polluted. Let's take a quick tour so you know how to clean it up.",
    icon: 'hand-wave',
    placement: 'center',
  },
  {
    targetId: 'world-progress',
    title: 'Your World Health',
    text: "This bar shows how clean your world is. Start the world at 0% and clean it all the way to 100% by doing real eco-actions!",
    icon: 'leaf',
    placement: 'top',
  },
  {
    targetId: 'points-badge',
    title: 'Energy Points',
    text: 'Every verified eco-action earns energy points. Spend them later to build your own pollution-free city.',
    icon: 'lightning-bolt',
    placement: 'bottom',
    padding: 6,
    radius: 16,
  },
  {
    targetId: 'world-cta',
    title: 'Take an Eco-Action',
    text: 'Tap here to snap a photo of a real eco-action. Zara AI checks it, and a real-world good deed cleans your world!',
    icon: 'camera',
    placement: 'top',
    radius: 20,
  },
  {
    title: "You're all set!",
    text: 'Clean the world to 100% to unlock the city builder. Ready to make a real difference?',
    icon: 'sprout',
    placement: 'center',
  },
];
