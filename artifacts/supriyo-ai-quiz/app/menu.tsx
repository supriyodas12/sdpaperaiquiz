import { View, ScrollView, StyleSheet, Linking, Alert, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { SectionLabel } from '@/components/SectionLabel';
import { MenuRow } from '@/components/MenuRow';

const SUPPORT_EMAIL = 'supriyo8844@gmail.com';
const OFFICIAL_WEBSITE = 'https://supriyoaiquiz.com';

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const openMail = (subject: string) => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`).catch(() => {
      Alert.alert('Could not open mail app', `Email us directly at ${SUPPORT_EMAIL}`);
    });
  };

  const openWebsite = () => {
    Linking.openURL(OFFICIAL_WEBSITE).catch(() => {
      Alert.alert('Could not open website', OFFICIAL_WEBSITE);
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('menuTitle')}</Text>
        <Pressable hitSlop={10} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.foreground} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <SectionLabel label={t('menuSupport')} />
          <View style={[styles.card, { borderRadius: colors.radius }]}>
            <MenuRow icon="person-circle-outline" label={t('menuDeveloperInfo')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'developer' } })} />
            <Divider color={colors.border} />
            <MenuRow icon="help-circle-outline" label={t('menuFaq')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'faq' } })} />
            <Divider color={colors.border} />
            <MenuRow icon="bug-outline" label={t('menuReportBug')} onPress={() => openMail('Bug report - Supriyo AI Quiz')} />
            <Divider color={colors.border} />
            <MenuRow icon="bulb-outline" label={t('menuSuggestFeature')} onPress={() => openMail('Feature suggestion - Supriyo AI Quiz')} />
          </View>
        </View>

        <View>
          <SectionLabel label={t('menuLegal')} />
          <View style={[styles.card, { borderRadius: colors.radius }]}>
            <MenuRow icon="shield-checkmark-outline" label={t('menuPrivacy')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'privacy' } })} />
            <Divider color={colors.border} />
            <MenuRow icon="document-text-outline" label={t('menuTerms')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'terms' } })} />
          </View>
        </View>

        <View>
          <SectionLabel label={t('menuAbout')} />
          <View style={[styles.card, { borderRadius: colors.radius }]}>
            <MenuRow icon="megaphone-outline" label={t('menuWhatsNew')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'whats-new' } })} />
            <Divider color={colors.border} />
            <MenuRow icon="list-outline" label={t('menuChangelog')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'changelog' } })} />
            <Divider color={colors.border} />
            <MenuRow icon="sparkles-outline" label={t('menuAiAccuracy')} onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: 'ai-accuracy' } })} />
            <Divider color={colors.border} />
            <MenuRow
              icon="refresh-outline"
              label={t('menuCheckUpdates')}
              onPress={() => Alert.alert(t('menuCheckUpdates'), "You're on the latest version.")}
              showChevron={false}
            />
            <Divider color={colors.border} />
            <MenuRow icon="information-circle-outline" label={t('menuAppVersion')} trailingText={version} showChevron={false} />
          </View>
        </View>

        <View>
          <SectionLabel label={t('menuCommunity')} />
          <View style={[styles.card, { borderRadius: colors.radius }]}>
            <MenuRow
              icon="star-outline"
              label={t('menuRateApp')}
              onPress={() => Alert.alert(t('menuRateApp'), 'Store listing coming soon!')}
              showChevron={false}
            />
            <Divider color={colors.border} />
            <MenuRow icon="heart-outline" label={t('menuSupportDeveloper')} onPress={() => openMail('Supporting Supriyo AI Quiz')} />
            <Divider color={colors.border} />
            <MenuRow icon="globe-outline" label={t('menuOfficialWebsite')} onPress={openWebsite} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Divider({ color }: { color: string }) {
  return <View style={{ height: 1, backgroundColor: color }} />;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 24,
  },
  card: {
    overflow: 'hidden',
  },
});
