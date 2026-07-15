import { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuizLibrary } from '@/contexts/QuizLibraryContext';
import { useQuizSession } from '@/contexts/QuizSessionContext';
import { ActionCard } from '@/components/ActionCard';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { t } = useLanguage();
  const { history, bookmarks, isLoaded } = useQuizLibrary();
  const { setPendingSource } = useQuizSession();
  const [busy, setBusy] = useState(false);

  const stats = useMemo(() => {
    const quizCount = history.length;
    const avgAccuracy = quizCount
      ? Math.round((history.reduce((sum, a) => sum + a.accuracy, 0) / quizCount) * 100)
      : 0;
    return { quizCount, avgAccuracy, bookmarkCount: bookmarks.length };
  }, [history, bookmarks]);

  const goToProcessing = (source: Parameters<typeof setPendingSource>[0]) => {
    setPendingSource(source);
    router.push('/processing');
  };

  const handleScanCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      if (!permission.canAskAgain) {
        Alert.alert('Camera access needed', 'Please enable camera access in Settings to scan documents.');
      } else {
        Alert.alert('Camera access needed', 'Supriyo AI Quiz needs camera access to scan your pages.');
      }
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: true, allowsEditing: false });
    if (result.canceled || !result.assets?.[0]?.base64) return;
    const asset = result.assets[0];
    goToProcessing({ kind: 'camera', images: [`data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`] });
  };

  const handleUploadImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      if (!permission.canAskAgain) {
        Alert.alert('Photo access needed', 'Please enable photo library access in Settings.');
      } else {
        Alert.alert('Photo access needed', 'Supriyo AI Quiz needs access to your photos to upload a page.');
      }
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      base64: true,
      allowsMultipleSelection: true,
      selectionLimit: 6,
    });
    if (result.canceled || result.assets.length === 0) return;
    const images = result.assets
      .filter((a) => a.base64)
      .map((a) => `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`);
    if (images.length === 0) return;
    goToProcessing({ kind: 'image', images });
  };

  const handleUploadPdf = async () => {
    try {
      setBusy(true);
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const file = new FileSystem.File(asset.uri);
      const base64 = await file.base64();
      goToProcessing({ kind: 'pdf', pdfBase64: `data:application/pdf;base64,${base64}` });
    } catch {
      Alert.alert('Could not read PDF', 'Please try a different file.');
    } finally {
      setBusy(false);
    }
  };

  const handlePasteText = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push('/paste-text');
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
    >
      <View style={styles.headerRow}>
        <View style={styles.brandRow}>
          <View style={[styles.logoDot, { backgroundColor: colors.primary }]}>
            <Ionicons name="sparkles" size={18} color={colors.primaryForeground} />
          </View>
          <View>
            <Text style={[styles.appName, { color: colors.foreground }]}>{t('appName')}</Text>
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>{t('tagline')}</Text>
          </View>
        </View>
        <View style={styles.headerIcons}>
          <Pressable hitSlop={10} onPress={() => router.push('/bookmarks')} style={styles.iconButton}>
            <Ionicons name="bookmark-outline" size={22} color={colors.foreground} />
          </Pressable>
          <Pressable hitSlop={10} onPress={() => router.push('/settings')} style={styles.iconButton}>
            <Ionicons name="settings-outline" size={22} color={colors.foreground} />
          </Pressable>
          <Pressable hitSlop={10} onPress={() => router.push('/menu')} style={styles.iconButton}>
            <Ionicons name="ellipsis-vertical" size={22} color={colors.foreground} />
          </Pressable>
        </View>
      </View>

      {isLoaded && stats.quizCount > 0 && (
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{stats.quizCount}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('homeStatsQuizzes')}</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{stats.avgAccuracy}%</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('homeStatsAccuracy')}</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{stats.bookmarkCount}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('homeStatsBookmarks')}</Text>
          </View>
        </View>
      )}

      <View style={styles.grid}>
        <ActionCard icon="camera" label={t('homeScanCamera')} onPress={handleScanCamera} />
        <ActionCard icon="image" label={t('homeUploadImage')} onPress={handleUploadImage} tint={colors.success} />
        <ActionCard icon="document-text" label={t('homeUploadPdf')} onPress={handleUploadPdf} tint={colors.warning} />
        <ActionCard icon="create" label={t('homePasteText')} onPress={handlePasteText} tint={colors.destructive} />
        <ActionCard icon="time" label={t('homeQuizHistory')} onPress={() => router.push('/history')} tint={colors.primary} />
        <ActionCard icon="bookmark" label={t('homeBookmarks')} onPress={() => router.push('/bookmarks')} tint={colors.success} />
      </View>

      {busy && (
        <View style={styles.busyRow}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexShrink: 1,
  },
  logoDot: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
  },
  tagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginTop: 2,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 4,
  },
  iconButton: {
    padding: 6,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderWidth: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  busyRow: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});
