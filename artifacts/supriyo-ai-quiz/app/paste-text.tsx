import { useState } from 'react';
import { View, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PrimaryButton } from '@/components/PrimaryButton';

export default function PasteTextScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const { setExtractedText, setOcrMeta } = useQuizSession();
  const [text, setText] = useState('');

  const handleContinue = () => {
    if (!text.trim()) return;
    setExtractedText(text.trim());
    setOcrMeta({
      detectedLanguage: 'unknown',
      containsMath: false,
      containsTable: false,
      containsDiagram: false,
      warnings: [],
    });
    router.push('/review');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader title={t('pasteTextTitle')} />
      <View style={styles.body}>
        <TextInput
          style={[
            styles.input,
            {
              color: colors.foreground,
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
          multiline
          textAlignVertical="top"
          placeholder={t('pasteTextPlaceholder')}
          placeholderTextColor={colors.mutedForeground}
          value={text}
          onChangeText={setText}
          autoFocus
        />
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton label={t('pasteTextContinue')} onPress={handleContinue} disabled={!text.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    paddingHorizontal: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    padding: 16,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
