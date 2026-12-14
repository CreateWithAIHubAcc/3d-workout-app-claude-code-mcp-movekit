// Finish celebration: a volt ring draws itself, a check pops in, particles burst out.
// Everything is instant with Reduce Motion.
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useReduceMotion } from '@/components/fade-in';
import { Icon } from '@/components/icons';
import { colors as c, motion } from '@/theme';

const native = Platform.OS !== 'web';

const SIZE = 168;
const STROKE = 10;
const R = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;
const PARTICLES = 18;

export function Celebration({ burst = true }: { burst?: boolean }) {
  const reduce = useReduceMotion();
  const [ring] = useState(() => new Animated.Value(0)); // JS-driven (SVG prop)
  const [pop] = useState(() => new Animated.Value(0));
  const [spread] = useState(() => new Animated.Value(0));
  // The ring is drawn from a listener rather than an animated SVG component:
  // Animated's SVG wrapper leaks a `collapsable` attribute into the DOM on web.
  const [drawn, setDrawn] = useState(0);
  useEffect(() => {
    const id = ring.addListener(({ value }) => setDrawn(value));
    return () => ring.removeListener(id);
  }, [ring]);

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLES }, (_, i) => {
        const angle = (i / PARTICLES) * Math.PI * 2 + (i % 2 ? 0.12 : -0.12);
        const distance = SIZE * (0.62 + ((i * 37) % 10) / 30);
        return {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size: 6 + ((i * 13) % 3) * 3,
          color: i % 3 === 0 ? c.text : c.accent,
          square: i % 4 === 1,
        };
      }),
    [],
  );

  useEffect(() => {
    if (reduce) {
      ring.setValue(1);
      pop.setValue(1);
      return;
    }
    const anim = Animated.sequence([
      Animated.timing(ring, { toValue: 1, duration: motion.slow * 1.4, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.parallel([
        Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: native }),
        burst
          ? Animated.timing(spread, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: native })
          : Animated.delay(0),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [reduce, burst, ring, pop, spread]);

  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {burst
        ? particles.map((p, i) => (
            <Animated.View
              key={i}
              style={[
                styles.particle,
                {
                  width: p.size,
                  height: p.size,
                  borderRadius: p.square ? 2 : p.size / 2,
                  backgroundColor: p.color,
                  opacity: spread.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateX: spread.interpolate({ inputRange: [0, 1], outputRange: [0, p.x] }) },
                    { translateY: spread.interpolate({ inputRange: [0, 1], outputRange: [0, p.y] }) },
                    { rotate: spread.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 180}deg`] }) },
                  ],
                },
              ]}
            />
          ))
        : null}
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={c.surfaceAlt} strokeWidth={STROKE} fill="none" />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={c.accent}
          strokeWidth={STROKE}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={CIRCUMFERENCE * (1 - drawn)}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>
      <Animated.View
        style={[
          styles.check,
          { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] },
        ]}>
        <Icon name="check" size={64} color={c.accentText} strokeWidth={3} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  particle: { position: 'absolute' },
  check: {
    position: 'absolute',
    width: SIZE - STROKE * 4,
    height: SIZE - STROKE * 4,
    borderRadius: SIZE,
    backgroundColor: c.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
