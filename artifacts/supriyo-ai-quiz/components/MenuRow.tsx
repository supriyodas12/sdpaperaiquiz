import { Pressable, Text, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface MenuRowProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress?: () => void;
  trailingText?: string;
  destructive?: boolean;
  showChevron?: boolean;
}

export function MenuRow({ icon, label, onPress, trailingText, destructive, showChevron = true }: MenuRowProps) {
  const colors = useColors();
  const tint = destructive ? colors.destructive : colors.foreground;

  return (
    <Pressable
      onPress={
        onPress
          ? () => {
              Haptics.selectionAsync().catch(() => {});
              onPress();
            }
          : undefined
      }
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.card, opacity: pressed && onPress ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <Text style={[styles.label, { color: tint }]} numberOfLines={1}>
        {label}
      </Text>
      {trailingText ? (
        <Text style={[styles.trailing, { color: colors.mutedForeground }]}>{trailingText}</Text>
      ) : null}
      {onPress && showChevron ? (
        <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
  },
  trailing: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginRight: 4,
  },
});
