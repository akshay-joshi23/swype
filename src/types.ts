export type LayerName = 'home' | 'processing' | 'results' | 'deep';
export const LAYER: Record<LayerName, number> = {
  home: 0,
  processing: 1,
  results: 2,
  deep: 3,
};

export type StepState = 'pending' | 'active' | 'done';

export interface Step {
  label: string;
  state: StepState;
}

export interface AppState {
  layer: number;
  showSessions: boolean;
  query: string;
  resultIndex: number;
  progress: number;
  steps: Step[];
}

export interface ResultData {
  name: string;
  signal: string;
  distance: string;
  price: string;
  wait: string;
  line: string;
  tag: string;
  accentTag: string;
  photoTone: string;
}

export interface SessionData {
  title: string;
  sub: string;
  time: string;
  tone: string;
  progress: number;
  pinned?: boolean;
  saved?: boolean;
}

export interface SourceData {
  name: string;
  weight: string;
  pos: boolean;
}

export interface ProScore {
  label: string;
  score: number;
}

export interface DeepData {
  name: string;
  rating: string;
  reviewCount: number;
  price: string;
  wait: string;
  hours: string;
  address: string;
  summary: string;
  pros: ProScore[];
  cons: string[];
  sources: SourceData[];
}
