import type { ResultData, SessionData, DeepData } from './types';

export const RESULTS: ResultData[] = [
  {
    name: 'Ippudo Bowery',
    signal: '4.6',
    distance: '0.4 mi',
    price: '$$',
    wait: '12 min wait',
    line: 'Tonkotsu specialist · the broth everyone agrees on.',
    tag: 'editor pick',
    accentTag: '#7F77DD',
    photoTone: '#3a2540',
  },
  {
    name: 'Ramen Setagaya',
    signal: '4.4',
    distance: '0.7 mi',
    price: '$',
    wait: 'no wait',
    line: 'Tokyo shio with a clean, salt-driven finish.',
    tag: 'no wait',
    accentTag: '#5DD4C0',
    photoTone: '#1d3530',
  },
  {
    name: 'Tonchin NY',
    signal: '4.5',
    distance: '0.9 mi',
    price: '$$',
    wait: '20 min wait',
    line: 'Late-night spot · open until 2am, full bar.',
    tag: 'open late',
    accentTag: '#E8A87C',
    photoTone: '#3a2a1d',
  },
];

export const SESSIONS: SessionData[] = [
  {
    title: 'Weekend in Lisbon',
    sub: '14 sources · neighborhoods, food, day trips',
    time: 'active 2h ago',
    tone: '#7F77DD',
    progress: 72,
    pinned: true,
  },
  {
    title: 'Replace bike chain on commuter',
    sub: '6 sources · part numbers, tools',
    time: 'yesterday',
    tone: '#5DD4C0',
    progress: 100,
    saved: true,
  },
  {
    title: 'Best espresso machines under $800',
    sub: '9 sources · reviews, comparisons',
    time: '3 days ago',
    tone: '#E8A87C',
    progress: 45,
  },
  {
    title: 'Why is my sourdough flat',
    sub: '4 sources · hydration, proofing',
    time: 'last week',
    tone: '#D77FB6',
    progress: 100,
    saved: true,
  },
  {
    title: 'Hiking trails in Marin',
    sub: '7 sources · permits, parking',
    time: '2 weeks ago',
    tone: '#7AA8E0',
    progress: 30,
  },
];

export const DEEP: DeepData = {
  name: 'Ippudo Bowery',
  rating: '4.6',
  reviewCount: 2847,
  price: '$$',
  wait: '12 min',
  hours: 'Open · closes 11pm',
  address: '65 4th Ave, NoHo',
  summary:
    'A Tonkotsu specialist that consistently lands at the top of every NYC ramen list. The signature Akamaru Modern is rich without being heavy — slow-simmered pork broth, garlic oil, miso paste — and the Hakata-style noodles hold their bite even at the bottom of the bowl. Service is brisk; expect a short wait at peak hours but tables turn fast.',
  pros: [
    { label: 'Broth depth', score: 95 },
    { label: 'Noodle texture', score: 92 },
    { label: 'Speed of service', score: 88 },
  ],
  cons: [
    'Cramped seating at peak hours',
    'Apps are forgettable — come for the bowl',
  ],
  sources: [
    { name: 'Eater NY', weight: 'critic', pos: true },
    { name: 'Infatuation', weight: 'critic', pos: true },
    { name: 'Reddit r/FoodNYC', weight: '847 mentions', pos: true },
    { name: 'Resy reviews', weight: '2.1k', pos: true },
  ],
};

export const CONTEXTS = [
  { title: 'Weekend in Lisbon', sub: '14 pages · active 2h ago', tone: '#7F77DD' },
  { title: 'Replace bike chain', sub: '6 pages · saved · yesterday', tone: '#5DD4C0' },
  { title: 'Best espresso machines under $800', sub: '9 pages · 3d ago', tone: '#E8A87C' },
];

export const STEPS_INITIAL = [
  { label: 'Reading reviews from 4 sources', state: 'pending' as const },
  { label: 'Comparing wait times nearby', state: 'pending' as const },
  { label: 'Filtering for tonight', state: 'pending' as const },
  { label: 'Synthesizing a shortlist', state: 'pending' as const },
];
