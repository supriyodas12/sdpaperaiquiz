import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';

interface ProgressBarProps {
  progress: number;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  const colors = useColors();
  const clamped = Math.max(0, Math.min(1, progress));

  const style = useAnimatedStyle(() => ({
    width: withTiming(`${clamped * 100}%`, { duration: 240 }),
  }));

  return (
    <View style={[styles.track, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}>
      <Animated.View style={[styles.fill, { backgroundColor: colors.primary, borderRadius: colors.radius }, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
