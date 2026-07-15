import { Pressable, Text, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface QuestionOptionRowProps {
  label: string;
  index: number;
  isSelected: boolean;
  isCorrect: boolean;
  revealed: boolean;
  disabled: boolean;
  onPress: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuestionOptionRow({
  label,
  index,
  isSelected,
  isCorrect,
  revealed,
  disabled,
  onPress,
}: QuestionOptionRowProps) {
  const colors = useColors();

  let borderColor = colors.border;
  let backgroundColor = colors.card;
  let letterBg = colors.secondary;
  let letterColor = colors.mutedForeground;
  let icon: React.ComponentProps<typeof Ionicons>['name'] | null = null;
  let iconColor = colors.foreground;

  if (revealed && isCorrect) {
    borderColor = colors.success;
    backgroundColor = `${colors.success}1A`;
    letterBg = colors.success;
    letterColor = colors.successForeground;
    icon = 'checkmark-circle';
    iconColor = colors.success;
  } else if (revealed && isSelected && !isCorrect) {
    borderColor = colors.destructive;
    backgroundColor = `${colors.destructive}1A`;
    letterBg = colors.destructive;
    letterColor = colors.destructiveForeground;
    icon = 'close-circle';
    iconColor = colors.destructive;
  } else if (isSelected) {
    borderColor = colors.primary;
    letterBg = colors.primary;
    letterColor = colors.primaryForeground;
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        styles.row,
        { borderColor, backgroundColor, borderRadius: colors.radius, opacity: pressed && !disabled ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.letter, { backgroundColor: letterBg }]}>
        <Text style={[styles.letterText, { color: letterColor }]}>{LETTERS[index]}</Text>
      </View>
      <Text style={[styles.label, { color: colors.cardForeground }]}>{label}</Text>
      {icon ? <Ionicons name={icon} size={20} color={iconColor} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1.5,
    gap: 12,
  },
  letter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },
  label: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    lineHeight: 21,
  },
});
