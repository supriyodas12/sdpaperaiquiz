import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface BadgeProps {
  label: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  tone?: 'default' | 'success' | 'warning' | 'destructive';
}

export function Badge({ label, icon, tone = 'default' }: BadgeProps) {
  const colors = useColors();

  const toneColor =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
        ? colors.warning
        : tone === 'destructive'
          ? colors.destructive
          : colors.primary;

  return (
    <View style={[styles.badge, { backgroundColor: `${toneColor}1F`, borderRadius: colors.radius }]}>
      {icon && <Ionicons name={icon} size={13} color={toneColor} style={{ marginRight: 5 }} />}
      <Text style={[styles.label, { color: toneColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
});
