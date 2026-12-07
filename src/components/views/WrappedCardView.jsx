import { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import { Check, Download, PartyPopper } from 'lucide-react';
import { formatINR } from '../../utils/insights';
import { PersonalityBadgeIllustration } from '../PersonalityBadge';

const CARD_THEMES = {
  royalGold: {
    label: 'Royal Gold',
    bg: 'radial-gradient(circle at 86% 12%, rgba(242, 193, 78, 0.28), transparent 44%), radial-gradient(circle at 12% 88%, rgba(127, 160, 255, 0.26), transparent 48%), linear-gradient(165deg, #0E2375 0%, #0A1B5E 52%, #050E36 100%)',
    border: 'rgba(242, 193, 78, 0.48)',
    accent: '#F2C14E',
  },
  midnightBlue: {
    label: 'Midnight Blue',
    bg: 'radial-gradient(circle at 82% 16%, rgba(127, 160, 255, 0.30), transparent 46%), radial-gradient(circle at 18% 85%, rgba(56, 189, 248, 0.20), transparent 50%), linear-gradient(165deg, #08174F 0%, #050E36 60%, #02071D 100%)',
    border: 'rgba(127, 160, 255, 0.45)',
    accent: '#7FA0FF',
  },
  emeraldLuxe: {
    label: 'Emerald Luxe',
    bg: 'radial-gradient(circle at 84% 15%, rgba(52, 211, 153, 0.26), transparent 46%), radial-gradient(circle at 15% 88%, rgba(242, 193, 78, 0.18), transparent 48%), linear-gradient(165deg, #0B2A4A 0%, #07193B 55%, #040B29 100%)',
    border: 'rgba(52, 211, 153, 0.45)',
    accent: '#34D399',
  },
};

/**
 * Wrapped Card Studio: Customize, celebrate, and export your 2026 Money Wrapped PNG.
 */
export function WrappedCardView({ userName, onChangeName, insights }) {
  const cardRef = useRef(null);
  const [themeKey, setThemeKey] = useState('royalGold');
  const [downloadState, setDownloadState] = useState('idle');

  const theme = CARD_THEMES[themeKey];
  const displayName = userName.trim() || 'Prem';
  const topMerchant = insights.upiAndChai.topMerchants[0];

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 72,
      origin: { y: 0.6 },
      colors: ['#F2C14E', '#7FA0FF', '#F7F3E6', '#34D399'],
    });
  };

  const handleDownload = async () => {
    if (!cardRef.current || downloadState === 'saving') return;
    setDownloadState('saving');

    try {
      let dataUrl;
      try {
        dataUrl = await toPng(cardRef.current, {
          cacheBust: true,
          pixelRatio: 2,
          backgroundColor: '#0A1B5E',
        });
      } catch {
        dataUrl = await toPng(cardRef.current, {
          cacheBust: true,
          pixelRatio: 2,
          backgroundColor: '#0A1B5E',
          skipFonts: true,
        });
      }

      const link = document.createElement('a');
      link.download = `${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-money-wrapped-2026.png`;
      link.href = dataUrl;
      link.click();

      setDownloadState('saved');
      triggerConfetti();
      setTimeout(() => setDownloadState('idle'), 2200);
    } catch {
      setDownloadState('idle');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7FA0FF]">
          Shareable Summary
        </p>
        <h2 className="font-display text-3xl font-bold tracking-tight text-[#F7F3E6] mt-1">
          Wrapped{' '}
          <span className="font-editorial italic font-normal text-4xl text-[#F2C14E]">
            Studio
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live Preview Card */}
        <div className="lg:col-span-6 flex justify-center">
          <div
            ref={cardRef}
            className="w-full max-w-[360px] relative rounded-[30px] p-6 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
            style={{
              background: theme.bg,
              border: `1px solid ${theme.border}`,
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 320 420"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.1]"
            >
              <circle cx="280" cy="40" r="140" fill="none" stroke={theme.accent} strokeWidth="1" />
              <circle
                cx="40"
                cy="390"
                r="110"
                fill="none"
                stroke="#7FA0FF"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
            </svg>

            <div className="relative flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span
                  className="text-[9px] font-bold uppercase tracking-[0.22em]"
                  style={{ color: theme.accent }}
                >
                  2026 Money Wrapped
                </span>
                <h3 className="font-display text-[26px] leading-tight font-bold tracking-tight text-[#F7F3E6] mt-0.5 truncate">
                  {displayName}&apos;s{' '}
                  <span
                    className="font-editorial italic font-normal text-[30px]"
                    style={{ color: theme.accent }}
                  >
                    Year
                  </span>
                </h3>
              </div>
              <PersonalityBadgeIllustration archetypeId={insights.personality.id} size={58} />
            </div>

            <div className="relative mt-4 pt-3.5 border-t border-[#F7F3E6]/14">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#7FA0FF] font-semibold">
                Total Spent
              </div>
              <div
                className="font-display text-[44px] leading-none font-bold tracking-[-0.03em] mt-1 tabular-nums"
                style={{ color: theme.accent }}
              >
                {formatINR(insights.totals.totalSpent)}
              </div>
            </div>

            <div className="relative grid grid-cols-2 gap-4 mt-4 py-3.5 border-y border-[#F7F3E6]/14">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
                  Top Category
                </div>
                <div className="font-display text-base font-bold text-[#F7F3E6] mt-0.5 truncate">
                  {insights.topCategory?.category}
                </div>
                <div className="text-[11px] font-medium tabular-nums" style={{ color: theme.accent }}>
                  {insights.topCategory?.percentage}% of spend
                </div>
              </div>

              <div className="border-l border-[#F7F3E6]/14 pl-4">
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
                  #1 Merchant
                </div>
                <div className="font-display text-base font-bold text-[#F7F3E6] mt-0.5 truncate">
                  {topMerchant?.merchant}
                </div>
                <div className="text-[11px] font-medium tabular-nums" style={{ color: theme.accent }}>
                  {topMerchant?.count} visits
                </div>
              </div>
            </div>

            <div className="relative mt-4 flex items-center justify-between gap-2">
              <div>
                <div
                  className="text-[9px] uppercase tracking-[0.2em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  Money Personality
                </div>
                <div className="font-display text-lg font-bold text-[#F7F3E6]">
                  {insights.personality.title}
                </div>
              </div>
              <span
                className="rounded-full px-3 py-1 font-display text-xs font-bold tabular-nums"
                style={{
                  border: `1px solid ${theme.border}`,
                  backgroundColor: 'rgba(247,243,230,0.08)',
                  color: theme.accent,
                }}
              >
                {insights.upiAndChai.chaiCount} chais
              </span>
            </div>

            <div className="relative mt-5 pt-3 border-t border-[#F7F3E6]/10 flex items-center justify-between text-[10px] text-[#F7F3E6]/55">
              <span>
                {insights.totals.transactionCount} taps • {insights.upiAndChai.upiPercent}% UPI
              </span>
              <span className="font-display tracking-[0.14em] uppercase text-[#7FA0FF]">
                #MoneyWrapped26
              </span>
            </div>
          </div>
        </div>

        {/* Studio Controls */}
        <div className="lg:col-span-6 luxe-surface rounded-3xl p-6 space-y-6">
          <div>
            <label
              htmlFor="studio-name-input"
              className="block text-[11px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold mb-2"
            >
              Card Name
            </label>
            <input
              id="studio-name-input"
              type="text"
              maxLength={18}
              value={userName}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-2xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-4 py-2.5 font-display text-lg font-bold text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
            />
          </div>

          <div>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold mb-2.5">
              Card Theme
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {Object.entries(CARD_THEMES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setThemeKey(key)}
                  className={`rounded-2xl py-2.5 px-3 text-xs font-display font-bold transition cursor-pointer ${
                    themeKey === key
                      ? 'bg-[#F2C14E] text-[#0A1B5E]'
                      : 'luxe-surface text-[#F7F3E6]/80 hover:border-[#F7F3E6]/35'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloadState === 'saving'}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#F2C14E] px-5 py-3 text-sm font-display font-bold text-[#0A1B5E] shadow-[0_8px_24px_rgba(242,193,78,0.3)] hover:brightness-105 transition cursor-pointer disabled:opacity-70"
            >
              {downloadState === 'saved' ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Saved PNG!
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  {downloadState === 'saving' ? 'Exporting…' : 'Download PNG Card'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={triggerConfetti}
              className="inline-flex items-center justify-center gap-2 rounded-full luxe-surface px-5 py-3 text-sm font-display font-bold text-[#F7F3E6] hover:border-[#F2C14E]/50 transition cursor-pointer"
            >
              <PartyPopper className="w-4 h-4 text-[#F2C14E]" aria-hidden="true" />
              Celebrate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
