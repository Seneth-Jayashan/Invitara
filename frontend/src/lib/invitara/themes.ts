export type InvitationThemeId =
  | 'champagne-editorial'
  | 'midnight-noir'
  | 'botanical-sage'
  | 'cobalt-executive'
  | 'sunset-terracotta'
  | 'minimalist-ivory';

export interface InvitationTheme {
  id: InvitationThemeId;
  name: string;
  tagline: string;
  surfaceClass: string;
  cardClass: string;
  accentBg: string;
  accentText: string;
  badgeClass: string;
  borderClass: string;
  heroGradient: string;
  swatchColor: string;
  isDark: boolean;
}

export const INVITATION_THEMES: Record<InvitationThemeId, InvitationTheme> = {
  'champagne-editorial': {
    id: 'champagne-editorial',
    name: 'Champagne Editorial',
    tagline: 'Warm silk, antique gold, timeless serif grace',
    surfaceClass: 'bg-[#faf6ef] text-[#231d16]',
    cardClass: 'bg-white/90 text-[#231d16] border-[#e6dccb]',
    accentBg: 'bg-[#9a6b2f] hover:bg-[#825823] text-white',
    accentText: 'text-[#8c5e23]',
    badgeClass: 'bg-[#f4ead8] text-[#7a501c] border-[#e2cfa9]',
    borderClass: 'border-[#e5dac6]',
    heroGradient:
      'from-[#f6ebd8] via-[#fcfaf5] to-[#efe2ca]',
    swatchColor: '#9a6b2f',
    isDark: false,
  },
  'midnight-noir': {
    id: 'midnight-noir',
    name: 'Midnight Noir',
    tagline: 'Obsidian velvet, brushed champagne, black-tie drama',
    surfaceClass: 'bg-[#0b0d13] text-[#f5f2eb]',
    cardClass: 'bg-[#141824]/95 text-[#f5f2eb] border-[#292f42]',
    accentBg: 'bg-[#d4af37] hover:bg-[#c19c26] text-[#0d0f14]',
    accentText: 'text-[#e5c158]',
    badgeClass: 'bg-[#212636] text-[#e8ca74] border-[#383f56]',
    borderClass: 'border-[#272c3d]',
    heroGradient:
      'from-[#191d2b] via-[#0d1018] to-[#1a1510]',
    swatchColor: '#d4af37',
    isDark: true,
  },
  'botanical-sage': {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    tagline: 'Eucalyptus mist, organic linen, garden serenity',
    surfaceClass: 'bg-[#f2f6f2] text-[#18261d]',
    cardClass: 'bg-white/90 text-[#18261d] border-[#d2dfd4]',
    accentBg: 'bg-[#2f6347] hover:bg-[#244e37] text-white',
    accentText: 'text-[#2c5e43]',
    badgeClass: 'bg-[#e1ece3] text-[#224a34] border-[#c4d9c8]',
    borderClass: 'border-[#d3e0d5]',
    heroGradient:
      'from-[#dce8de] via-[#f4f8f4] to-[#e4ede5]',
    swatchColor: '#2f6347',
    isDark: false,
  },
  'cobalt-executive': {
    id: 'cobalt-executive',
    name: 'Cobalt Executive',
    tagline: 'Architectural slate, electric sapphire, summit-ready',
    surfaceClass: 'bg-[#0f172a] text-[#f8fafc]',
    cardClass: 'bg-[#17223b]/95 text-[#f8fafc] border-[#28385e]',
    accentBg: 'bg-[#3b82f6] hover:bg-[#2563eb] text-white',
    accentText: 'text-[#60a5fa]',
    badgeClass: 'bg-[#1e325a] text-[#93c5fd] border-[#2f4b82]',
    borderClass: 'border-[#27385c]',
    heroGradient:
      'from-[#172554] via-[#0f172a] to-[#0c1a32]',
    swatchColor: '#3b82f6',
    isDark: true,
  },
  'sunset-terracotta': {
    id: 'sunset-terracotta',
    name: 'Sunset Terracotta',
    tagline: 'Mediterranean clay, sun-baked rose, vibrant celebration',
    surfaceClass: 'bg-[#fdf5f1] text-[#2c1813]',
    cardClass: 'bg-white/90 text-[#2c1813] border-[#efd6cb]',
    accentBg: 'bg-[#c25435] hover:bg-[#a64226] text-white',
    accentText: 'text-[#b54829]',
    badgeClass: 'bg-[#fbe6dd] text-[#9b3a1e] border-[#f2c6b4]',
    borderClass: 'border-[#eed6cb]',
    heroGradient:
      'from-[#fae1d6] via-[#fef8f5] to-[#f7d8cc]',
    swatchColor: '#c25435',
    isDark: false,
  },
  'minimalist-ivory': {
    id: 'minimalist-ivory',
    name: 'Minimalist Ivory',
    tagline: 'Gallery white, crisp charcoal, architectural calm',
    surfaceClass: 'bg-[#f8f9fa] text-[#111317]',
    cardClass: 'bg-white text-[#111317] border-[#e2e5ea]',
    accentBg: 'bg-[#18181b] hover:bg-[#27272a] text-white',
    accentText: 'text-[#18181b]',
    badgeClass: 'bg-[#f1f3f5] text-[#27272a] border-[#dcdfe4]',
    borderClass: 'border-[#e4e7ec]',
    heroGradient:
      'from-[#eef0f3] via-[#ffffff] to-[#f2f4f7]',
    swatchColor: '#18181b',
    isDark: false,
  },
};

export function getInvitationTheme(themeId?: string | null): InvitationTheme {
  if (themeId && themeId in INVITATION_THEMES) {
    return INVITATION_THEMES[themeId as InvitationThemeId];
  }
  return INVITATION_THEMES['champagne-editorial'];
}

