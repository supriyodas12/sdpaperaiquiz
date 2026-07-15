import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState } from '@/components/EmptyState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Badge } from '@/components/Badge';

export default function BookmarksScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { bookmarks, removeBookmark } = useQuizLibrary();
  const { setActiveQuiz, setAnswers, setQuizStartedAt } = useQuizSession();

  const handlePractice = () => {
    if (bookmarks.length === 0) return;
    setActiveQuiz({
      questions: bookmarks.map(({ bookmarkId, attemptId, attemptTitle, bookmarkedAt, ...question }) => question),
      sourceKind: 'bookmarks',
      difficulty: 'mixed',
      detectedLanguage: 'unknown',
      titleOverride: 'Bookmarked questions',
    });
    setAnswers(new Array(bookmarks.length).fill(null));
    setQuizStartedAt(Date.now());
    router.push('/quiz');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={t('bookmarksTitle')} />
      {bookmarks.length === 0 ? (
        <EmptyState icon="bookmark-outline" title={t('bookmarksEmpty')} />
      ) : (
        <>
          <FlatList
            data={bookmarks}
            keyExtractor={(item) => item.bookmarkId}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <View style={styles.cardHeader}>
                  <Text style={[styles.source, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {item.attemptTitle}
                  </Text>
                  <Pressable hitSlop={10} onPress={() => removeBookmark(item.bookmarkId)}>
                    <Ionicons name="bookmark" size={18} color={colors.primary} />
                  </Pressable>
                </View>
                <Text style={[styles.question, { color: colors.foreground }]}>{item.question}</Text>
                <Text style={[styles.answer, { color: colors.success }]}>{item.options[item.correctAnswerIndex]}</Text>
                <Badge label={item.difficulty} tone={item.difficulty === 'hard' ? 'destructive' : 'warning'} />
              </View>
            )}
          />
          <View style={styles.footer}>
            <PrimaryButton label={t('bookmarksPractice')} onPress={handlePractice} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  source: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    flex: 1,
    marginRight: 8,
  },
  question: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    lineHeight: 21,
  },
  answer: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 4,
  },
});
