import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { ProgressBar } from '@/components/ProgressBar';
import { QuestionOptionRow } from '@/components/QuestionOptionRow';
import { PrimaryButton } from '@/components/PrimaryButton';
import { generateId } from '@/lib/id';
import type { QuizAttempt } from '@/types/quiz';

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function QuizScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const { activeQuiz, answers, setAnswers, quizStartedAt } = useQuizSession();
  const { addAttempt } = useQuizLibrary();
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!quizStartedAt) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - quizStartedAt) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [quizStartedAt]);

  if (!activeQuiz || activeQuiz.questions.length === 0) {
    router.replace('/');
    return null;
  }

  const question = activeQuiz.questions[index];
  const total = activeQuiz.questions.length;
  const currentAnswer = answers[index] ?? null;
  const revealed = currentAnswer !== null;
  const isLast = index === total - 1;

  const selectAnswer = (optionIndex: number) => {
    if (revealed) return;
    const next = [...answers];
    next[index] = optionIndex;
    setAnswers(next);
  };

  const finishQuiz = (finalAnswers: (number | null)[]) => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    finalAnswers.forEach((answer, i) => {
      if (answer === null) {
        skipped += 1;
      } else if (answer === activeQuiz.questions[i].correctAnswerIndex) {
        correct += 1;
      } else {
        wrong += 1;
      }
    });
    const timeTakenSeconds = quizStartedAt ? Math.floor((Date.now() - quizStartedAt) / 1000) : elapsed;
    const attempt: QuizAttempt = {
      id: generateId('attempt'),
      title: activeQuiz.titleOverride ?? `${total}-question quiz`,
      sourceKind: activeQuiz.sourceKind,
      createdAt: Date.now(),
      questions: activeQuiz.questions,
      answers: finalAnswers,
      correctCount: correct,
      wrongCount: wrong,
      skippedCount: skipped,
      accuracy: total > 0 ? correct / total : 0,
      timeTakenSeconds,
      difficulty: activeQuiz.difficulty,
      detectedLanguage: activeQuiz.detectedLanguage,
    };
    addAttempt(attempt);
    router.replace({ pathname: '/result', params: { attemptId: attempt.id } });
  };

  const handleNext = () => {
    if (isLast) {
      finishQuiz(answers);
      return;
    }
    setIndex(index + 1);
  };

  const handleSkip = () => {
    if (revealed) return;
    if (isLast) {
      finishQuiz(answers);
      return;
    }
    setIndex(index + 1);
  };

  const handlePrevious = () => {
    if (index === 0) return;
    setIndex(index - 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerTopRow}>
          <Text style={[styles.counter, { color: colors.mutedForeground }]}>
            {t('quizQuestionOf', { current: index + 1, total })}
          </Text>
          <Text style={[styles.timer, { color: colors.mutedForeground }]}>{formatElapsed(elapsed)}</Text>
        </View>
        <ProgressBar progress={(index + 1) / total} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.question, { color: colors.foreground }]}>{question.question}</Text>

        <View style={styles.options}>
          {question.options.map((option, optionIndex) => (
            <QuestionOptionRow
              key={optionIndex}
              label={option}
              index={optionIndex}
              isSelected={currentAnswer === optionIndex}
              isCorrect={optionIndex === question.correctAnswerIndex}
              revealed={revealed}
              disabled={revealed}
              onPress={() => selectAnswer(optionIndex)}
            />
          ))}
        </View>

        {revealed && (
          <View style={[styles.explanationCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.explanationTitle, { color: colors.primary }]}>{t('quizExplanation')}</Text>
            <Text style={[styles.explanationBody, { color: colors.cardForeground }]}>{question.explanation}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.footerRow}>
          {index > 0 && (
            <View style={{ flex: 1 }}>
              <PrimaryButton label={t('quizPrevious')} variant="outline" onPress={handlePrevious} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            {revealed ? (
              <PrimaryButton label={isLast ? t('quizFinish') : t('quizNext')} onPress={handleNext} />
            ) : (
              <PrimaryButton label={t('quizSkip')} variant="secondary" onPress={handleSkip} />
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  counter: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  timer: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 20,
  },
  question: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  options: {
    gap: 12,
  },
  explanationCard: {
    padding: 16,
    borderWidth: 1,
    gap: 6,
  },
  explanationTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  explanationBody: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
