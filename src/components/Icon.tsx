import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export default function Icon({ name, size = 18, color = '#fff', strokeWidth = 1.6 }: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const p = { stroke: color, strokeWidth, fill: 'none' };

  switch (name) {
    case 'arrow-up':
      return <Svg {...common}><Path d="M12 19V5M5 12l7-7 7 7" {...p} /></Svg>;
    case 'arrow-down':
      return <Svg {...common}><Path d="M12 5v14M5 12l7 7 7-7" {...p} /></Svg>;
    case 'arrow-left':
      return <Svg {...common}><Path d="M19 12H5M12 5l-7 7 7 7" {...p} /></Svg>;
    case 'arrow-right':
      return <Svg {...common}><Path d="M5 12h14M12 5l7 7-7 7" {...p} /></Svg>;
    case 'sparkle':
      return (
        <Svg {...common}>
          <Path d="M12 3l1.8 4.7L18 9.5l-4.2 1.8L12 16l-1.8-4.7L6 9.5l4.2-1.8z" {...p} />
          <Path d="M19 16l.7 1.7L21 18.5l-1.3.7L19 21l-.7-1.7L17 18.5l1.3-.7z" {...p} />
        </Svg>
      );
    case 'mic':
      return (
        <Svg {...common}>
          <Rect x="9" y="3" width="6" height="12" rx="3" {...p} />
          <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" {...p} />
        </Svg>
      );
    case 'star':
      return <Svg {...common}><Path d="M12 3l2.6 5.4 5.9.6-4.4 4 1.3 5.9L12 16l-5.4 2.9 1.3-5.9-4.4-4 5.9-.6z" {...p} /></Svg>;
    case 'pin':
      return (
        <Svg {...common}>
          <Path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z" {...p} />
          <Circle cx="12" cy="9" r="2.5" {...p} />
        </Svg>
      );
    case 'clock':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="9" {...p} />
          <Path d="M12 7v5l3 2" {...p} />
        </Svg>
      );
    case 'dollar':
      return <Svg {...common}><Path d="M12 3v18M16 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8" {...p} /></Svg>;
    case 'directions':
      return (
        <Svg {...common}>
          <Path d="M12 3l9 9-9 9-9-9z" {...p} />
          <Path d="M8 12h6v-3l4 3-4 3v-3" {...p} />
        </Svg>
      );
    case 'bookmark':
      return <Svg {...common}><Path d="M6 4h12v17l-6-4-6 4z" {...p} /></Svg>;
    case 'share':
      return (
        <Svg {...common}>
          <Circle cx="6" cy="12" r="2.5" {...p} />
          <Circle cx="18" cy="6" r="2.5" {...p} />
          <Circle cx="18" cy="18" r="2.5" {...p} />
          <Path d="M8 11l8-4M8 13l8 4" {...p} />
        </Svg>
      );
    case 'check':
      return <Svg {...common}><Path d="M5 12l5 5 9-11" {...p} /></Svg>;
    case 'x':
      return <Svg {...common}><Path d="M6 6l12 12M18 6L6 18" {...p} /></Svg>;
    case 'globe':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="9" {...p} />
          <Path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" {...p} />
        </Svg>
      );
    case 'layers':
      return (
        <Svg {...common}>
          <Path d="M12 3l9 5-9 5-9-5z" {...p} />
          <Path d="M3 13l9 5 9-5M3 17l9 5 9-5" {...p} />
        </Svg>
      );
    case 'phone':
      return <Svg {...common}><Path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" {...p} /></Svg>;
    case 'menu':
      return <Svg {...common}><Path d="M4 7h16M4 12h16M4 17h16" {...p} /></Svg>;
    case 'chevron-right':
      return <Svg {...common}><Path d="M9 6l6 6-6 6" {...p} /></Svg>;
    case 'chevron-up':
      return <Svg {...common}><Path d="M6 15l6-6 6 6" {...p} /></Svg>;
    case 'chevron-down':
      return <Svg {...common}><Path d="M6 9l6 6 6-6" {...p} /></Svg>;
    case 'leaf':
      return (
        <Svg {...common}>
          <Path d="M21 3c-7 0-14 4-14 11a6 6 0 0 0 6 6c7 0 8-7 8-17z" {...p} />
          <Path d="M3 21c4-9 9-13 14-15" {...p} />
        </Svg>
      );
    case 'fire':
      return <Svg {...common}><Path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4-1 0-1-2 0-3 1 1 2-1 3-3z" {...p} /></Svg>;
    case 'heart':
      return <Svg {...common}><Path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" {...p} /></Svg>;
    case 'plus':
      return <Svg {...common}><Path d="M12 5v14M5 12h14" {...p} /></Svg>;
    case 'reset':
      return (
        <Svg {...common}>
          <Path d="M3 12a9 9 0 1 0 3-6.7L3 8" {...p} />
          <Path d="M3 3v5h5" {...p} />
        </Svg>
      );
    default:
      return <Svg {...common}><Circle cx="12" cy="12" r="3" {...p} /></Svg>;
  }
}
