import { Text, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function SectionLabel({ label }: { label: string }) {
  const colors = useColors();
  return <Text style={[styles.label, { color: colors.mutedForeground }]}>{label.toUpperCase()}</Text>;
}

const styles = StyleSheet.create({
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 4,
  },
});
