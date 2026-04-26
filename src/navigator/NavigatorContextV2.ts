import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export interface Tab {
  id: string;
  query: string;
  title: string;
  bgColor: string;
  loadState: 'loading' | 'content';
}

export interface NavigatorContextV2Value {
  layer: number;
  showSessions: boolean;
  query: string;
  setQuery: (q: string) => void;
  tabs: Tab[];
  activeTabIndex: number;

  navigateUp: () => void;
  navigateDown: () => void;
  navigateLeft: () => void;
  navigateRight: () => void;
  handleSubmit: () => void;
  setActiveTabIndex: (fn: (i: number) => number) => void;

  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  tabDragX: SharedValue<number>;
  tabIndexSV: SharedValue<number>;
  axisLock: SharedValue<'x' | 'y' | null>;
}

export const NavigatorContextV2 = createContext<NavigatorContextV2Value | null>(null);

export function useNavigatorV2(): NavigatorContextV2Value {
  const ctx = useContext(NavigatorContextV2);
  if (!ctx) throw new Error('useNavigatorV2 must be used inside GestureNavigatorV2');
  return ctx;
}
