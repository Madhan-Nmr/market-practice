export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  tint: string;
  profit: string;
  loss: string;
  buy: string;
  sell: string;
  accent: string;
  accentLight: string;
  warning: string;
  tabIconDefault: string;
  tabIconSelected: string;
  inputBg: string;
  inputBorder: string;
  overlay: string;
  shimmer: string;
  gold: string;
  silver: string;
  bronze: string;
  gradientCard: [string, string, string];
};

const Colors: { dark: ThemeColors; light: ThemeColors } = {
  dark: {
    background: '#0A0E1A',
    surface: '#131829',
    surfaceElevated: '#1C2137',
    card: '#161B2E',
    border: '#252B42',
    text: '#FFFFFF',
    textSecondary: '#8B93B0',
    textMuted: '#5A6180',
    tint: '#00D68F',
    profit: '#00D68F',
    loss: '#FF4757',
    buy: '#00D68F',
    sell: '#FF4757',
    accent: '#3B82F6',
    accentLight: '#1D4ED8',
    warning: '#FFBE0B',
    tabIconDefault: '#5A6180',
    tabIconSelected: '#00D68F',
    inputBg: '#1C2137',
    inputBorder: '#252B42',
    overlay: 'rgba(0, 0, 0, 0.6)',
    shimmer: '#1C2137',
    gold: '#FFD700',
    silver: '#C0C0C0',
    bronze: '#CD7F32',
    gradientCard: ['#131829', '#1A2040', '#131829'],
  },
  light: {
    background: '#F5F6FA',
    surface: '#FFFFFF',
    surfaceElevated: '#F0F1F5',
    card: '#FFFFFF',
    border: '#E2E4EC',
    text: '#0F1629',
    textSecondary: '#5A6180',
    textMuted: '#8B93B0',
    tint: '#00B377',
    profit: '#00A86B',
    loss: '#E53E3E',
    buy: '#00A86B',
    sell: '#E53E3E',
    accent: '#3B82F6',
    accentLight: '#2563EB',
    warning: '#E5A800',
    tabIconDefault: '#8B93B0',
    tabIconSelected: '#00B377',
    inputBg: '#F0F1F5',
    inputBorder: '#E2E4EC',
    overlay: 'rgba(0, 0, 0, 0.3)',
    shimmer: '#E8E9ED',
    gold: '#D4A800',
    silver: '#8E8E93',
    bronze: '#A0652A',
    gradientCard: ['#FFFFFF', '#F5F6FA', '#FFFFFF'],
  },
};

export default Colors;
