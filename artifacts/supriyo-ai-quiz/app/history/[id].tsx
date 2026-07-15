import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/EmptyState';

export default function HistoryDetailScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getAttempt } = useQuizLibrary();
  const { setActiveQuiz, setAnswers, setQuizStartedAt } = useQuizSession();

  const attempt = getAttempt(id);

  if (!attempt) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title={t('historyTitle')} />
        <EmptyState icon="alert-circle-outline" title="Quiz not found" />
      </View>
    );
  }

  const startQuiz = (questions: typeof attempt.questions, titleOverride: string) => {
    setActiveQuiz({
      questions,
      sourceKind: attempt.sourceKind,
      difficulty: attempt.difficulty,
      detectedLanguage: attempt.detectedLanguage,
      titleOverride,
    });
    setAnswers(new Array(questions.length).fill(null));
    setQuizStartedAt(Date.now());
    router.replace('/quiz');
  };

  const wrongQuestions = attempt.questions.filter((q, i) => attempt.answers[i] !== q.correctAnswerIndex);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={attempt.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.scoreText, { color: colors.foreground }]}>{Math.round(attempt.accuracy * 100)}%</Text>
          <View style={styles.badgeRow}>
            <Badge label={`${attempt.correctCount} ${t('resultCorrect')}`} tone="success" />
            <Badge label={`${attempt.wrongCount} ${t('resultWrong')}`} tone="destructive" />
            <Badge label={`${attempt.skippedCount} ${t('resultSkipped')}`} tone="warning" />
          </View>
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
            {new Date(attempt.createdAt).toLocaleString()}
          </Text>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label={t('resultReviewAnswers')}
            onPress={() => router.push({ pathname: '/review-answers', params: { attemptId: attempt.id } })}
          />
          {wrongQuestions.length > 0 && (
            <PrimaryButton
              label={t('resultRetryWrong')}
              variant="secondary"
              onPress={() => startQuiz(wrongQuestions, `${attempt.title} (missed)`)}
            />
          )}
          <PrimaryButton label={t('resultRetryAll')} variant="secondary" onPress={() => startQuiz(attempt.questions, attempt.title)} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 20,
  },
  summaryCard: {
    padding: 20,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  scoreText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 32,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  dateText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  actions: {
    gap: 12,
  },
});
