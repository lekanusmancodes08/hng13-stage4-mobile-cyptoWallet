/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';
 
// Theme Configuration
export const themes = {
  light: {
    bg: "#F9FBFF",          // cold white with faint blue
    cardBg: "#FFFFFF",
    primary: "#2A3E8C",     // strong navy blue
    primaryDark: "#1B275E", // deep professional blue
    text: "#1A1C2E",        // dark slate
    textSecondary: "#5A6275",
    border: "#E3E8F0",
    surface: "#EDF2F9",
    correct: "#2BAE66",
    incorrect: "#D9534F",
    unanswered: "#E0A800",
    shadow: "#0000001A",
  },

  dark: {
    bg: "#0E1428",          // cold near‑black blue
    cardBg: "#16213E",
    primary: "#4A6FEA",     // soft bright blue accent
    primaryDark: "#2746B6",
    text: "#E8EAF6",
    textSecondary: "#B0B6CA",
    border: "#1E2A52",
    surface: "#1A2238",
    correct: "#39D98A",
    incorrect: "#FF6B6B",
    unanswered: "#FFD93D",
    shadow: "#00000066",
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
