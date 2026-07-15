import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { PrimaryButton } from '@/components/PrimaryButton';

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const { getAttempt } = useQuizLibrary();
  const { setActiveQuiz, setAnswers, setQuizStartedAt } = useQuizSession();

  const attempt = getAttempt(attemptId);

  if (!attempt) {
    router.replace('/');
    return null;
  }

  const scorePercent = Math.round(attempt.accuracy * 100);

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

  const handleRetryAll = () => {
    startQuiz(attempt.questions, attempt.title);
  };

  const handleRetryWrong = () => {
    const wrongQuestions = attempt.questions.filter((q, i) => attempt.answers[i] !== q.correctAnswerIndex);
    if (wrongQuestions.length === 0) return;
    startQuiz(wrongQuestions, `${attempt.title} (missed)`);
  };

  const hasWrong = attempt.wrongCount + attempt.skippedCount > 0;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={[styles.scoreRing, { borderColor: colors.primary, backgroundColor: colors.card }]}>
        <Text style={[styles.scorePercent, { color: colors.foreground }]}>{scorePercent}%</Text>
        <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>{t('resultScore')}</Text>
      </View>

      <Text style={[styles.title, { color: colors.foreground }]}>{t('resultTitle')}</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Ionicons name="checkmark-circle" size={20} color={colors.success} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>{attempt.correctCount}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('resultCorrect')}</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Ionicons name="close-circle" size={20} color={colors.destructive} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>{attempt.wrongCount}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('resultWrong')}</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Ionicons name="remove-circle" size={20} color={colors.warning} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>{attempt.skippedCount}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('resultSkipped')}</Text>
        </View>
      </View>

      <View style={[styles.timeCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Ionicons name="time-outline" size={18} color={colors.mutedForeground} />
        <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
          {t('resultTime')}: {formatElapsed(attempt.timeTakenSeconds)}
        </Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton label={t('resultReviewAnswers')} onPress={() => router.push({ pathname: '/review-answers', params: { attemptId: attempt.id } })} />
        {hasWrong && <PrimaryButton label={t('resultRetryWrong')} variant="secondary" onPress={handleRetryWrong} />}
        <PrimaryButton label={t('resultRetryAll')} variant="secondary" onPress={handleRetryAll} />
        <PrimaryButton label={t('resultBackHome')} variant="outline" onPress={() => router.replace('/')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 20,
  },
  scoreRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scorePercent: {
    fontFamily: 'Inter_700Bold',
    fontSize: 34,
  },
  scoreLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    marginTop: 2,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    gap: 6,
  },
  statValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  timeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    padding: 14,
    borderWidth: 1,
    justifyContent: 'center',
  },
  timeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
});
