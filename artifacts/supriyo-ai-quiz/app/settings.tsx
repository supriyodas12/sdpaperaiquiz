import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useTheme, type ThemeMode } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { MenuRow } from '@/components/MenuRow';
import type { AiProvider } from '@/types/quiz';

const THEME_OPTIONS: { value: ThemeMode; labelKey: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { value: 'dark', labelKey: 'settingsThemeDark', icon: 'moon' },
  { value: 'light', labelKey: 'settingsThemeLight', icon: 'sunny' },
  { value: 'system', labelKey: 'settingsThemeSystem', icon: 'phone-portrait' },
];

const AI_PROVIDERS: { value: AiProvider; label: string; available: boolean }[] = [
  { value: 'gemini', label: 'Google Gemini', available: true },
  { value: 'openai', label: 'OpenAI', available: false },
  { value: 'claude', label: 'Anthropic Claude', available: false },
  { value: 'deepseek', label: 'DeepSeek', available: false },
  { value: 'ollama', label: 'Ollama (local)', available: false },
];

export default function SettingsScreen() {
  const colors = useColors();
  const { mode, setMode } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { aiProvider, setAiProvider } = useSettings();
  const { history, clearHistory } = useQuizLibrary();

  const handleClearHistory = () => {
    if (history.length === 0) return;
    Alert.alert(t('settingsClearHistory'), undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={t('settingsTitle')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <SectionLabel label={t('settingsAppearance')} />
          <View style={styles.segmentRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = mode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setMode(opt.value)}
                  style={[
                    styles.segment,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <Ionicons name={opt.icon} size={18} color={active ? colors.primaryForeground : colors.foreground} />
                  <Text style={[styles.segmentLabel, { color: active ? colors.primaryForeground : colors.foreground }]}>
                    {t(opt.labelKey as never)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <SectionLabel label={t('settingsLanguage')} />
          <View style={styles.segmentRow}>
            <Pressable
              onPress={() => setLanguage('en')}
              style={[
                styles.segment,
                { backgroundColor: language === 'en' ? colors.primary : colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Text style={[styles.segmentLabel, { color: language === 'en' ? colors.primaryForeground : colors.foreground }]}>
                {t('settingsLanguageEnglish')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setLanguage('bn')}
              style={[
                styles.segment,
                { backgroundColor: language === 'bn' ? colors.primary : colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Text style={[styles.segmentLabel, { color: language === 'bn' ? colors.primaryForeground : colors.foreground }]}>
                {t('settingsLanguageBangla')}
              </Text>
            </Pressable>
          </View>
        </View>

        <View>
          <SectionLabel label={t('settingsAiProvider')} />
          <View style={[styles.listCard, { borderRadius: colors.radius, overflow: 'hidden' }]}>
            {AI_PROVIDERS.map((provider, i) => (
              <View key={provider.value}>
                <Pressable
                  disabled={!provider.available}
                  onPress={() => setAiProvider(provider.value)}
                  style={[styles.providerRow, { backgroundColor: colors.card, opacity: provider.available ? 1 : 0.5 }]}
                >
                  <Ionicons
                    name={aiProvider === provider.value ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={aiProvider === provider.value ? colors.primary : colors.mutedForeground}
                  />
                  <Text style={[styles.providerLabel, { color: colors.cardForeground }]}>{provider.label}</Text>
                  {!provider.available && (
                    <Text style={[styles.comingSoon, { color: colors.mutedForeground }]}>{t('settingsComingSoon')}</Text>
                  )}
                </Pressable>
                {i < AI_PROVIDERS.length - 1 && <View style={{ height: 1, backgroundColor: colors.border }} />}
              </View>
            ))}
          </View>
        </View>

        <View>
          <SectionLabel label={t('settingsData')} />
          <View style={[styles.listCard, { borderRadius: colors.radius, overflow: 'hidden' }]}>
            <MenuRow icon="trash-outline" label={t('settingsClearHistory')} onPress={handleClearHistory} destructive showChevron={false} />
            <View style={{ height: 1, backgroundColor: colors.border }} />
            <MenuRow icon="cloud-outline" label={t('settingsCloudBackup')} trailingText={t('settingsCloudBackupSubtitle')} showChevron={false} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 24,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderWidth: 1,
  },
  segmentLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  listCard: {
    borderWidth: 0,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  providerLabel: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
  },
  comingSoon: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
});
