// MoveKit clip player, following the MoveKit skill's React Native / Expo guide:
// poster on top until the clip is actually playing (never a black frame), muted,
// looping, inline, mixes with the user's music, and with Reduce Motion on (or if
// the video fails) the poster stays.
import { useEvent } from 'expo';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { Exercise } from '@/catalog';
import { Icon } from '@/components/icons';
import { colors, radius } from '@/theme';

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => subscription.remove();
  }, []);
  return reduce;
}

/** False while the app is in the background, so no clip decodes off-screen. */
function useAppActive(): boolean {
  const [activeApp, setActiveApp] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActiveApp(s === 'active'));
    return () => sub.remove();
  }, []);
  return activeApp;
}

interface Props {
  exercise: Pick<Exercise, 'name' | 'video' | 'poster'>;
  /** Pause when off-screen or not the focus. */
  active?: boolean;
  rounded?: boolean;
  /** Fill the parent (hero layouts) instead of a 16:9 box. */
  fill?: boolean;
  /**
   * Hero layouts only: scale the clip up so the figure reads bigger. The clips have
   * empty studio space at the sides, so up to ~1.25 never crops the movement.
   */
  zoom?: number;
  style?: StyleProp<ViewStyle>;
}

/** MoveKit clips are 1936×1072. */
const CLIP_ASPECT = 1936 / 1072;

/** Frame colour is the clips' own studio backdrop, so the clip blends edge to edge (DESIGN.md §6). */
export function ExerciseVideo({ exercise, active = true, rounded = true, fill = false, zoom = 1, style }: Props) {
  const reduceMotion = useReduceMotion();
  // Screens stay mounted under the stack (e.g. Today under an exercise page), so only
  // the focused screen's clip may play: at most one video runs at a time.
  const focused = useIsFocused();
  const appActive = useAppActive();
  const [tapped, setTapped] = useState(false);
  const player = useVideoPlayer(exercise.video, (instance) => {
    instance.loop = true;
    instance.muted = true;
    instance.audioMixingMode = 'mixWithOthers';
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const failed = status === 'error';
  const shouldPlay = active && focused && appActive && !failed && (!reduceMotion || tapped);

  useEffect(() => {
    if (shouldPlay) player.play();
    else player.pause();
  }, [shouldPlay, player]);

  return (
    <Pressable
      onPress={() => setTapped(true)}
      accessibilityRole="image"
      accessibilityLabel={`${exercise.name} animation`}
      accessibilityHint={reduceMotion && !tapped ? 'Tap to play the animation' : undefined}
      style={[fill ? styles.fillFrame : styles.frame, rounded && styles.rounded, style]}>
      <View style={fill ? [styles.clip, { transform: [{ scale: zoom }] }] : styles.fill}>
        {!failed && (
          <VideoView player={player} style={styles.fill} nativeControls={false} contentFit="contain" />
        )}
        {(!isPlaying || failed) && (
          <Image source={exercise.poster} style={styles.fill} contentFit="contain" transition={0} priority="high" />
        )}
      </View>
      {reduceMotion && !tapped && !failed && (
        <View style={styles.hint} pointerEvents="none">
          <Icon name="play" size={12} color={colors.text} filled />
          <Text style={styles.hintText}>Tap to play</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, overflow: 'hidden', backgroundColor: colors.stage },
  fillFrame: { flex: 1, width: '100%', overflow: 'hidden', backgroundColor: colors.stage, justifyContent: 'center' },
  clip: { width: '100%', aspectRatio: CLIP_ASPECT },
  rounded: { borderRadius: radius.lg, borderCurve: 'continuous' },
  // Explicit size (not just absoluteFill): on web the <video> otherwise keeps its intrinsic 1936 px width.
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  hint: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10,10,9,0.75)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  hintText: { color: colors.text, fontSize: 12, fontWeight: '600' },
});
