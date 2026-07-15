import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState } from '@/components/EmptyState';
import { INFO_PAGES } from '@/constants/infoContent';

export default function InfoScreen() {
  const colors = useColors();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const page = INFO_PAGES[slug ?? ''];

  if (!page) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title="Not found" />
        <EmptyState icon="document-outline" title="This page is not available." />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={page.title} />
      <ScrollView contentContainerStyle={styles.content}>
        {page.sections.map((section, i) => (
          <View key={i} style={styles.section}>
            {section.heading && <Text style={[styles.heading, { color: colors.foreground }]}>{section.heading}</Text>}
            <Text style={[styles.body, { color: colors.mutedForeground }]}>{section.body}</Text>
          </View>
        ))}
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
  section: {
    gap: 8,
  },
  heading: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 21,
  },
});
