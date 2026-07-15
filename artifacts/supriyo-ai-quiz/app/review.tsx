import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Badge } from '@/components/Badge';
import type { Difficulty } from '@/types/quiz';

const QUESTION_COUNT_PRESETS = [10, 20, 30, 50, 100];
const DIFFICULTIES: { value: Difficulty; labelKey: string }[] = [
  { value: 'easy', labelKey: 'Easy' },
  { value: 'medium', labelKey: 'Medium' },
  { value: 'hard', labelKey: 'Hard' },
  { value: 'mixed', labelKey: 'Mixed' },
];

export default function ReviewScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const { extractedText, setExtractedText, ocrMeta, setPendingQuizConfig } = useQuizSession();
  const [questionCount, setQuestionCount] = useState(10);
  const [customCount, setCustomCount] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('mixed');

  const effectiveCount = showCustom ? Math.max(1, Math.min(100, parseInt(customCount, 10) || 0)) : questionCount;

  const handleGenerate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setPendingQuizConfig({ questionCount: effectiveCount, difficulty });
    router.push('/generating');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={t('reviewTitle')} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>{t('reviewEditHint')}</Text>

        {ocrMeta && (
          <View style={styles.badgeRow}>
            <Badge
              icon="language"
              label={
                ocrMeta.detectedLanguage === 'bn'
                  ? 'Bangla'
                  : ocrMeta.detectedLanguage === 'en'
                    ? 'English'
                    : ocrMeta.detectedLanguage === 'mixed'
                      ? 'Bangla + English'
                      : 'Text'
              }
            />
            {ocrMeta.containsMath && <Badge icon="calculator" label="Math detected" tone="warning" />}
            {ocrMeta.containsTable && <Badge icon="grid" label="Table detected" tone="warning" />}
            {ocrMeta.containsDiagram && <Badge icon="image" label="Diagram detected" tone="warning" />}
          </View>
        )}

        <TextInput
          style={[
            styles.textArea,
            { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
          multiline
          textAlignVertical="top"
          value={extractedText}
          onChangeText={setExtractedText}
        />

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('reviewQuestionCount')}</Text>
        <View style={styles.chipRow}>
          {QUESTION_COUNT_PRESETS.map((count) => {
            const active = !showCustom && questionCount === count;
            return (
              <Pressable
                key={count}
                onPress={() => {
                  setShowCustom(false);
                  setQuestionCount(count);
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.secondary,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? colors.primaryForeground : colors.secondaryForeground }]}>
                  {count}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setShowCustom(true)}
            style={[
              styles.chip,
              { backgroundColor: showCustom ? colors.primary : colors.secondary, borderRadius: colors.radius },
            ]}
          >
            <Text style={[styles.chipText, { color: showCustom ? colors.primaryForeground : colors.secondaryForeground }]}>
              {t('reviewCustom')}
            </Text>
          </Pressable>
        </View>
        {showCustom && (
          <TextInput
            style={[
              styles.customInput,
              { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
            keyboardType="number-pad"
            placeholder="1-100"
            placeholderTextColor={colors.mutedForeground}
            value={customCount}
            onChangeText={setCustomCount}
          />
        )}

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('reviewDifficulty')}</Text>
        <View style={styles.chipRow}>
          {DIFFICULTIES.map((d) => {
            const active = difficulty === d.value;
            return (
              <Pressable
                key={d.value}
                onPress={() => setDifficulty(d.value)}
                style={[
                  styles.chip,
                  { backgroundColor: active ? colors.primary : colors.secondary, borderRadius: colors.radius },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? colors.primaryForeground : colors.secondaryForeground }]}>
                  {d.labelKey}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton
          label={t('reviewGenerate')}
          onPress={handleGenerate}
          disabled={!extractedText.trim() || effectiveCount < 1}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 16,
  },
  hint: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  textArea: {
    minHeight: 160,
    borderWidth: 1,
    padding: 14,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  customInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
