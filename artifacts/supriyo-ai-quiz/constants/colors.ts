/**
 * Semantic design tokens for Supriyo AI Quiz.
 *
 * Concept: "Study after dark" — a focused, near-black study-lamp interface
 * with an electric-indigo primary (AI/generation actions) kept visually
 * distinct from a dedicated success green (correct answers) and amber
 * (streaks/highlights). Dark is the default; light is available in Settings.
 */

const colors = {
  dark: {
    text: '#EDEFF7',
    tint: '#7C6BFF',

    background: '#090B12',
    foreground: '#EDEFF7',

    card: '#141826',
    cardForeground: '#EDEFF7',

    primary: '#7C6BFF',
    primaryForeground: '#FFFFFF',

    secondary: '#1B2032',
    secondaryForeground: '#C9CDE0',

    muted: '#1B2032',
    mutedForeground: '#8B90A8',

    accent: '#232A42',
    accentForeground: '#EDEFF7',

    destructive: '#FF5470',
    destructiveForeground: '#FFFFFF',

    success: '#33D17A',
    successForeground: '#052712',

    warning: '#FFB020',
    warningForeground: '#2B1A00',

    border: '#232A42',
    input: '#1B2032',
  },

  light: {
    text: '#12141F',
    tint: '#5B45E0',

    background: '#F6F6FC',
    foreground: '#12141F',

    card: '#FFFFFF',
    cardForeground: '#12141F',

    primary: '#5B45E0',
    primaryForeground: '#FFFFFF',

    secondary: '#EEEEF9',
    secondaryForeground: '#12141F',

    muted: '#EEEEF9',
    mutedForeground: '#6C7089',

    accent: '#E7E3FF',
    accentForeground: '#382B96',

    destructive: '#E11D48',
    destructiveForeground: '#FFFFFF',

    success: '#0F9D58',
    successForeground: '#FFFFFF',

    warning: '#B25E00',
    warningForeground: '#FFFFFF',

    border: '#E4E5F1',
    input: '#E4E5F1',
  },

  radius: 18,
};

export default colors;
