import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/EmptyState';

export default function ReviewAnswersScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const { getAttempt, isBookmarked, toggleBookmark } = useQuizLibrary();

  const attempt = getAttempt(attemptId);

  if (!attempt) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title={t('reviewAnswersTitle')} />
        <EmptyState icon="alert-circle-outline" title="Quiz not found" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={t('reviewAnswersTitle')} />
      <ScrollView contentContainerStyle={styles.content}>
        {attempt.questions.map((question, i) => {
          const userAnswer = attempt.answers[i];
          const bookmarked = isBookmarked(attempt.id, question.id);
          return (
            <View
              key={question.id}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.questionNumber, { color: colors.mutedForeground }]}>Q{i + 1}</Text>
                <Pressable hitSlop={10} onPress={() => toggleBookmark({ id: attempt.id, title: attempt.title }, question)}>
                  <Ionicons
                    name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={bookmarked ? colors.primary : colors.mutedForeground}
                  />
                </Pressable>
              </View>
              <Text style={[styles.question, { color: colors.foreground }]}>{question.question}</Text>

              <View style={styles.answerRow}>
                <Text style={[styles.answerLabel, { color: colors.mutedForeground }]}>{t('yourAnswer')}: </Text>
                <Text
                  style={[
                    styles.answerValue,
                    { color: userAnswer === question.correctAnswerIndex ? colors.success : colors.destructive },
                  ]}
                >
                  {userAnswer === null || userAnswer === undefined ? '—' : question.options[userAnswer]}
                </Text>
              </View>
              {userAnswer !== question.correctAnswerIndex && (
                <View style={styles.answerRow}>
                  <Text style={[styles.answerLabel, { color: colors.mutedForeground }]}>{t('correctAnswer')}: </Text>
                  <Text style={[styles.answerValue, { color: colors.success }]}>
                    {question.options[question.correctAnswerIndex]}
                  </Text>
                </View>
              )}

              <Text style={[styles.explanation, { color: colors.cardForeground }]}>{question.explanation}</Text>

              <View style={styles.badgeRow}>
                <Badge label={`${Math.round(question.confidenceScore * 100)}% ${t('aiConfidence')}`} icon="sparkles" />
                <Badge
                  label={question.difficulty}
                  tone={question.difficulty === 'hard' ? 'destructive' : question.difficulty === 'medium' ? 'warning' : 'success'}
                />
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 14,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionNumber: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
  question: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },
  answerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  answerLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  answerValue: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    flexShrink: 1,
  },
  explanation: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 19,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
});
