import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type { Step } from '../types';

export interface NavigatorContextValue {
  // React state (for screen logic)
  layer: number;
  showSessions: boolean;
  query: string;
  setQuery: (q: string) => void;
  resultIndex: number;
  progress: number;
  steps: Step[];

  // Navigate callbacks
  navigateUp: () => void;
  navigateDown: () => void;
  navigateLeft: () => void;
  navigateRight: () => void;
  handleSubmit: () => void;
  setResultIndex: (fn: (i: number) => number) => void;

  // Shared values for gesture feedback (write from screens, read from navigator)
  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  axisLock: SharedValue<'x' | 'y' | null>;
}

export const NavigatorContext = createContext<NavigatorContextValue | null>(null);

export function useNavigator(): NavigatorContextValue {
  const ctx = useContext(NavigatorContext);
  if (!ctx) throw new Error('useNavigator must be used inside GestureNavigator');
  return ctx;
}
