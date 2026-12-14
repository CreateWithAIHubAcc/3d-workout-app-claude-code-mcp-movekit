// Shared primitives. Rules: DESIGN.md §6.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icons';
import { colors as c, font, radius, space } from '@/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const buttonFill: Record<ButtonVariant, string> = {
  primary: c.accent,
  secondary: c.surfaceAlt,
  ghost: 'transparent',
  danger: c.surfaceAlt,
};
const buttonText: Record<ButtonVariant, string> = {
  primary: c.accentText,
  secondary: c.text,
  ghost: c.textMuted,
  danger: c.danger,
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  large,
  icon,
  style,
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** 64 pt, for the workout player's main action. */
  large?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}) {
  const fg = buttonText[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [
        styles.button,
        large && styles.buttonLarge,
        variant === 'ghost' && styles.buttonGhost,
        {
          backgroundColor: buttonFill[variant],
          opacity: disabled ? 0.35 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !disabled ? 0.97 : 1 }],
        },
        style,
      ]}>
      {icon ? <Icon name={icon} size={large ? 24 : 20} color={fg} strokeWidth={2.5} /> : null}
      <Text style={[font.button, large && styles.buttonLabelLarge, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Round icon-only button for headers and the player chrome. */
export function IconButton({
  icon,
  label,
  onPress,
  tone = 'dark',
  size = 44,
  disabled,
  accessibilityHint,
  style,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: 'dark' | 'stage';
  /** 44 in headers; 64 beside a large button. */
  size?: number;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = tone === 'stage' ? 'rgba(10,10,9,0.08)' : c.surfaceAlt;
  const fg = tone === 'stage' ? c.stageText : c.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, opacity: disabled ? 0.35 : pressed ? 0.7 : 1 },
        style,
      ]}>
      <Icon name={icon} size={size > 50 ? 24 : 20} color={fg} />
    </Pressable>
  );
}

/** Large tappable answer card used in onboarding and settings. */
export function OptionCard({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      aria-checked={selected}
      style={({ pressed }) => [
        styles.option,
        {
          backgroundColor: selected ? c.accentSoft : c.surface,
          borderColor: selected ? c.accent : c.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[font.bodyStrong, { color: c.text }]}>{title}</Text>
        {subtitle ? <Text style={[font.small, { color: c.textMuted }]}>{subtitle}</Text> : null}
      </View>
      <View style={[styles.check, selected ? { backgroundColor: c.accent, borderColor: c.accent } : { borderColor: c.border }]}>
        {selected ? <Icon name="check" size={14} color={c.accentText} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      aria-checked={selected}
      aria-disabled={disabled}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? c.accent : c.surface,
          borderColor: selected ? c.accent : c.border,
          // A locked-on chip (Bodyweight) is information, not a dead control: keep it readable.
          opacity: disabled && !selected ? 0.45 : pressed ? 0.8 : 1,
        },
      ]}>
      <Text style={[font.small, { fontWeight: '600', color: selected ? c.accentText : c.text }]}>{label}</Text>
    </Pressable>
  );
}

/** Muscle tag: volt for primary, outlined for secondary. */
export function MuscleTag({ label, primary }: { label: string; primary: boolean }) {
  return (
    <View
      style={[
        styles.chip,
        primary ? { backgroundColor: c.accent, borderColor: c.accent } : { backgroundColor: 'transparent', borderColor: c.textFaint },
      ]}>
      <Text style={[font.small, { fontWeight: '600', color: primary ? c.accentText : c.text }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginBottom: space.md }, style]}>
      <Text style={[font.label, { color: c.textMuted }]}>{children}</Text>
    </View>
  );
}

/** Big condensed screen title with an optional overline. */
export function ScreenTitle({ overline, title, right }: { overline?: string; title: string; right?: ReactNode }) {
  return (
    <View style={styles.screenTitle}>
      <View style={{ flex: 1, gap: space.xs }}>
        {overline ? <Text style={[font.label, { color: c.accent }]}>{overline}</Text> : null}
        <Text style={[font.title, { color: c.text }]} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

export function StatTile({ value, label, accent }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <View style={[styles.stat, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Text style={[font.stat, { color: accent ? c.accent : c.text }]}>{value}</Text>
      <Text style={[font.label, { color: c.textMuted, fontSize: 11 }]}>{label}</Text>
    </View>
  );
}

export function Card({ children, style, highlight }: { children: ReactNode; style?: StyleProp<ViewStyle>; highlight?: boolean }) {
  return (
    <View style={[styles.card, { borderColor: highlight ? c.accent : c.border }, style]}>{children}</View>
  );
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'success' | 'accent' }) {
  const bg = { neutral: c.surfaceAlt, success: c.successSoft, accent: c.accentSoft }[tone];
  const fg = { neutral: c.textMuted, success: c.success, accent: c.accent }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[font.label, { fontSize: 11, letterSpacing: 0.8, color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLarge: { minHeight: 64 },
  buttonGhost: { minHeight: 44 },
  buttonLabelLarge: { fontSize: 19, fontWeight: '800' },
  iconButton: { alignItems: 'center', justifyContent: 'center' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 1.5,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    paddingVertical: space.base,
    paddingHorizontal: space.lg,
    minHeight: 72,
  },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  screenTitle: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  stat: {
    flex: 1,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    paddingVertical: space.base,
    paddingHorizontal: space.base,
    gap: space.xs,
  },
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: space.lg,
  },
  badge: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
});
