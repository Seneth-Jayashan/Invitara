import { getTemplateById, type InvitationTemplate } from './templates';

export type InvitationThemeId = string;

export interface InvitationTheme {
  id: string;
  name: string;
  tagline: string;
  swatchColor: string;
  isDark: boolean;
  template: InvitationTemplate;
}

export function getInvitationTheme(themeId?: string | null): InvitationTheme {
  const tpl = getTemplateById(themeId);
  return {
    id: tpl.id,
    name: tpl.name,
    tagline: tpl.subtitle,
    swatchColor: tpl.accentColor,
    isDark: tpl.isDark,
    template: tpl,
  };
}
