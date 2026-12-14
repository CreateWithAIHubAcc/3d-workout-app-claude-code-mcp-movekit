// Line icons, 2 pt stroke on a 24 pt grid (DESIGN.md §6 Icons).
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

export type IconName =
  'gear' | 'close' | 'list' | 'check' | 'flame' | 'search' | 'shuffle' | 'play' | 'alert' | 'clock' | 'arrow-right';

const paths: Record<IconName, string[]> = {
  gear: [
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  ],
  close: ['M18 6 6 18', 'M6 6l12 12'],
  list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  check: ['M20 6 9 17l-5-5'],
  flame: [
    'M12 22c4 0 7-2.7 7-7 0-4.5-3.5-7-4.5-10-1.5 2-2 3.5-2.5 5-1-1-1.5-2-1.5-3.5C8 8.5 5 11.5 5 15c0 4.3 3 7 7 7Z',
  ],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  shuffle: ['M16 3h5v5', 'M4 20 21 3', 'M21 16v5h-5', 'm15 15 6 6', 'M4 4l5 5'],
  play: ['M6 4l14 8-14 8V4Z'],
  alert: ['M12 9v4', 'M12 17h.01', 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z'],
  clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 6v6l4 2'],
  'arrow-right': ['M5 12h14', 'm12 5 7 7-7 7'],
};

export function Icon({
  name,
  size = 22,
  color,
  strokeWidth = 2,
  filled,
}: {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
  filled?: boolean;
}) {
  return (
    // Decorative: the View hides it from screen readers on every platform (Svg props don't reach the DOM on web).
    <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {paths[name].map((d) => (
          <Path
            key={d}
            d={d}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={filled ? color : 'none'}
          />
        ))}
      </Svg>
    </View>
  );
}

/** Small solid dot, e.g. for status. */
export function Dot({ size = 8, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={color} />
    </Svg>
  );
}
