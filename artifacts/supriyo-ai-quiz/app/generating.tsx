import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useGenerateQuiz } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { Difficulty } from '@/types/quiz';

export default function GeneratingScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { extractedText, pendingQuizConfig, setActiveQuiz, setAnswers, setQuizStartedAt } = useQuizSession();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const startedRef = useRef(false);
  const configRef = useRef<{ questionCount: number; difficulty: Difficulty } | null>(null);

  const mutation = useGenerateQuiz({
    mutation: {
      onSuccess: (data) => {
        setActiveQuiz({
          questions: data.questions,
          sourceKind: 'text',
          difficulty: configRef.current?.difficulty ?? 'mixed',
          detectedLanguage: data.detectedLanguage,
        });
        setAnswers(new Array(data.questions.length).fill(null));
        setQuizStartedAt(Date.now());
        router.replace('/quiz');
      },
      onError: () => {
        setErrorMessage('We could not generate your quiz. Please try again.');
      },
    },
  });

  const runGeneration = () => {
    const config = pendingQuizConfig ?? configRef.current ?? { questionCount: 10, difficulty: 'mixed' as Difficulty };
    configRef.current = config;
    setErrorMessage(null);
    mutation.mutate({
      data: {
        sourceText: extractedText,
        questionCount: config.questionCount,
        difficulty: config.difficulty,
        language: 'auto',
      },
    });
  };

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    runGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (errorMessage) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.foreground }]}>{errorMessage}</Text>
        <View style={styles.errorActions}>
          <PrimaryButton label={t('processingRetry')} onPress={runGeneration} />
          <PrimaryButton label={t('processingCancel')} variant="outline" onPress={() => router.replace('/')} />
        </View>
      </View>
    );
  }

  return <LoadingOverlay title={t('generatingTitle')} subtitle={t('generatingSubtitle')} />;
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 24,
  },
  errorTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    textAlign: 'center',
  },
  errorActions: {
    width: '100%',
    gap: 12,
  },
});
