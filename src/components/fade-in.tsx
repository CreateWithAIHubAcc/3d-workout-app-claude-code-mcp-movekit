import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

import { motion } from '@/theme';

const useNativeDriver = Platform.OS !== 'web';

export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/**
 * Fades and rises its children in when mounted. Give it a `key` that changes
 * (e.g. the exercise index) to replay the entrance. Instant with Reduce Motion.
 */
export function FadeIn({
  children,
  style,
  rise = 24,
  duration = motion.base,
  delay = 0,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  rise?: number;
  duration?: number;
  delay?: number;
}) {
  const reduce = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: reduce ? 0 : duration,
      delay: reduce ? 0 : delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver,
    });
    anim.start();
    return () => anim.stop();
  }, [progress, reduce, duration, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) }],
        },
      ]}>
      {children}
    </Animated.View>
  );
}
