import { View, Text, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';

export default function HistoryScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { history, removeAttempt, clearHistory } = useQuizLibrary();

  const handleClearAll = () => {
    if (history.length === 0) return;
    Alert.alert(t('historyClearAll'), undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader
        title={t('historyTitle')}
        right={
          history.length > 0 ? (
            <Pressable hitSlop={10} onPress={handleClearAll}>
              <Ionicons name="trash-outline" size={20} color={colors.destructive} />
            </Pressable>
          ) : undefined
        }
      />
      {history.length === 0 ? (
        <EmptyState icon="time-outline" title={t('historyEmpty')} />
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onLongPress={() =>
                Alert.alert('Delete this quiz?', undefined, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => removeAttempt(item.id) },
                ])
              }
              onPress={() => router.push({ pathname: '/history/[id]', params: { id: item.id } })}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            >
              <View style={styles.cardTop}>
                <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.score, { color: item.accuracy >= 0.6 ? colors.success : colors.destructive }]}>
                  {Math.round(item.accuracy * 100)}%
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Badge label={`${item.questions.length} questions`} />
                <Badge label={item.difficulty} tone="warning" />
              </View>
              <Text style={[styles.date, { color: colors.mutedForeground }]}>
                {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 12,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  score: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
  },
  date: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
});
