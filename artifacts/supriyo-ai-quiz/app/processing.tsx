import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useExtractTextFromContent } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { PrimaryButton } from '@/components/PrimaryButton';

export default function ProcessingScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { pendingSource, setExtractedText, setOcrMeta } = useQuizSession();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const startedRef = useRef(false);

  const mutation = useExtractTextFromContent({
    mutation: {
      onSuccess: (data) => {
        setExtractedText(data.extractedText);
        setOcrMeta({
          detectedLanguage: data.detectedLanguage,
          containsMath: data.containsMath,
          containsTable: data.containsTable,
          containsDiagram: data.containsDiagram,
          warnings: data.warnings,
        });
        router.replace('/review');
      },
      onError: () => {
        setErrorMessage('We could not read that document. Please check your connection and try again.');
      },
    },
  });

  const runExtraction = () => {
    if (!pendingSource) {
      router.replace('/');
      return;
    }
    setErrorMessage(null);
    mutation.mutate({
      data: {
        images: pendingSource.images ?? [],
        pdfBase64: pendingSource.pdfBase64 ?? null,
        languageHint: 'auto',
      },
    });
  };

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    runExtraction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (errorMessage) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.foreground }]}>{errorMessage}</Text>
        <View style={styles.errorActions}>
          <PrimaryButton label={t('processingRetry')} onPress={runExtraction} />
          <PrimaryButton label={t('processingCancel')} variant="outline" onPress={() => router.replace('/')} />
        </View>
      </View>
    );
  }

  return <LoadingOverlay title={t('processingTitle')} subtitle={t('processingOcr')} />;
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
