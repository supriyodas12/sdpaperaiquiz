import { useColorScheme } from 'react-native';
import colors from '@/constants/colors';
import { useTheme } from '@/contexts/ThemeContext';

/**
 * Returns the design tokens for the active palette.
 *
 * The app defaults to dark mode regardless of device appearance. Users can
 * force light mode or follow the system setting from Settings, via
 * ThemeContext. This hook must be called inside a component (it depends on
 * ThemeProvider being mounted above it in app/_layout.tsx).
 */
export function useColors() {
  const { mode } = useTheme();
  const systemScheme = useColorScheme();
  const resolved = mode === 'system' ? (systemScheme ?? 'dark') : mode;
  const palette = resolved === 'light' ? colors.light : colors.dark;
  return { ...palette, radius: colors.radius };
}
