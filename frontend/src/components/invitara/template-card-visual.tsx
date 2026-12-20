'use client';

import type { InvitationTemplate } from '@/lib/invitara/templates';

interface TemplateCardVisualProps {
  template: InvitationTemplate;
}

export function TemplateCardVisual({ template }: TemplateCardVisualProps) {
  return (
    <div
      className="relative rounded-2xl p-4 sm:p-5 overflow-hidden flex items-center justify-center gap-3 min-h-[235px]"
      style={{
        background: `radial-gradient(circle at top right, ${template.badgeBg}, #f9eff2)`,
      }}
    >
      {/* Left Phone Frame — Interactive Opening Cover */}
      <div
        className="w-[116px] h-[204px] rounded-[22px] border-[4px] border-neutral-900 shadow-xl overflow-hidden flex flex-col items-center justify-between p-2.5 text-center shrink-0 relative"
        style={{
          background: template.heroGrad,
          color: template.textColor,
        }}
      >
        <div className="w-8 h-1.5 rounded-full bg-neutral-900/20 mt-0.5" />
        <div className="space-y-1.5">
          <div className="text-[8px] uppercase tracking-[0.2em] opacity-70">
            {template.category}
          </div>
          <div
            className="mx-auto h-11 w-11 rounded-full flex items-center justify-center text-xl shadow-md border"
            style={{
              backgroundColor: template.cardBg,
              borderColor: template.accentColor,
            }}
          >
            <span aria-hidden="true">{template.sealEmoji}</span>
          </div>
          <p className="font-display text-xs font-bold leading-tight line-clamp-2 px-1">
            {template.defaultTitle}
          </p>
        </div>
        <div
          className="rounded-full px-2 py-0.5 text-[7px] font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: template.accentColor,
            color: template.isDark ? '#111' : '#fff',
          }}
        >
          {template.openingStyle.replace('-', ' ')}
        </div>
      </div>

      {/* Right Opened Invitation Card */}
      <div
        className="w-[132px] h-[212px] rounded-xl border shadow-lg overflow-hidden flex flex-col justify-between p-3 text-center shrink-0"
        style={{
          backgroundColor: template.surfaceBg,
          color: template.textColor,
          borderColor: `${template.accentColor}40`,
        }}
      >
        <div className="space-y-1">
          <div
            className="text-[7px] font-bold uppercase tracking-[0.18em]"
            style={{ color: template.accentColor }}
          >
            Invitation
          </div>
          <p className="font-display text-[13px] font-bold leading-tight line-clamp-2">
            {template.defaultTitle}
          </p>
          <p className="text-[8px] opacity-70 line-clamp-2">
            {template.defaultVenue}
          </p>
        </div>

        {/* Mini Countdown Boxes */}
        <div className="grid grid-cols-4 gap-1 my-1">
          {['24', '08', '45', '12'].map((num, idx) => (
            <div
              key={idx}
              className="rounded border py-1 text-[8px] font-mono font-bold"
              style={{
                backgroundColor: template.cardBg,
                borderColor: `${template.accentColor}35`,
              }}
            >
              {num}
            </div>
          ))}
        </div>

        {/* Mini Schedule & RSVP CTA */}
        <div className="space-y-1.5">
          <div
            className="rounded-md px-2 py-1 text-[7px] text-left border"
            style={{
              backgroundColor: template.cardBg,
              borderColor: `${template.accentColor}30`,
            }}
          >
            <div className="font-semibold truncate">
              {template.defaultSchedule[0]?.time} · {template.defaultSchedule[0]?.title}
            </div>
          </div>
          <div
            className="rounded-full py-1 text-[8px] font-semibold"
            style={{
              backgroundColor: template.accentColor,
              color: template.isDark ? '#111' : '#fff',
            }}
          >
            RSVP Now
          </div>
        </div>
      </div>
    </div>
  );
}

