import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Coffee,
  Crown,
  Flame,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { AnimatedNumber } from '../AnimatedNumber';
import { formatCompactINR, formatINR } from '../../utils/insights';
import { PersonalityBadgeIllustration } from '../PersonalityBadge';

/**
 * Home Overview Dashboard: KPIs, interactive Category Donut + Bars,
 * 12-month Savings Curve, Top Merchants, and Chai Habit spotlight.
 */
export function OverviewView({
  userName,
  onChangeName,
  insights,
  onJumpToTransactions,
  onNavigateTab,
}) {
  const { totals, categories, topCategory, mostExpensiveDay, upiAndChai, savings, personality } =
    insights;

  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(null);

  // Donut setup
  const radius = 66;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;
  const mainCats = categories.slice(0, 5);
  const restCats = categories.slice(5);
  const legendItems =
    restCats.length > 0
      ? [
          ...mainCats,
          {
            category: 'Other',
            total: restCats.reduce((s, c) => s + c.total, 0),
            percentage: Math.max(
              1,
              Math.round(restCats.reduce((s, c) => s + c.exactPercentage, 0))
            ),
            color: '#64748B',
          },
        ]
      : mainCats;

  let cumulativeOffset = 0;
  const totalForArc = legendItems.reduce((s, c) => s + c.total, 0) || 1;
  const slices = legendItems.map((item) => {
    const fraction = item.total / totalForArc;
    const dashLength = Math.max(2, fraction * circumference - 3.5);
    const offset = -cumulativeOffset;
    cumulativeOffset += fraction * circumference;
    return { ...item, dashLength, offset };
  });

  const activeDonutItem = legendItems.find((i) => i.category === selectedCat) || null;

  // Savings waveform setup
  const waveW = 460;
  const waveH = 140;
  const padX = 16;
  const zeroY = 78;
  const maxAbs = Math.max(...savings.months.map((m) => Math.abs(m.saved)), 1);
  const points = savings.months.map((m, idx) => {
    const x = padX + (idx / 11) * (waveW - padX * 2);
    const y =
      m.saved >= 0
        ? zeroY - (m.saved / maxAbs) * 54
        : zeroY + (Math.abs(m.saved) / maxAbs) * 44;
    return { ...m, x, y };
  });
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x},${zeroY} ${points
    .map((p) => `L ${p.x},${p.y}`)
    .join(' ')} L ${points[points.length - 1].x},${zeroY} Z`;

  const selectedMonth = selectedMonthIdx !== null ? savings.months[selectedMonthIdx] : null;
  const topFiveBars = categories.slice(0, 5);
  const maxBarTotal = topFiveBars[0]?.total || 1;

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Inline Name Editor + Quick Navigation */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7FA0FF]">
            2026 Financial Snapshot
          </p>
          <div className="flex flex-wrap items-baseline gap-2 mt-1">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F3E6]">
              Welcome back,
            </h2>
            <input
              type="text"
              maxLength={18}
              value={userName}
              onChange={(e) => onChangeName(e.target.value)}
              aria-label="Edit your display name"
              className="bg-transparent border-b border-[#F2C14E]/45 focus:border-[#F2C14E] font-editorial italic text-3xl sm:text-4xl text-[#F2C14E] w-40 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('planner')}
            className="inline-flex items-center gap-1.5 rounded-full luxe-gold-surface px-4 py-2 text-xs font-display font-bold text-[#F2C14E] hover:brightness-110 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Plan 2027 Budget
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('wrapped')}
            className="inline-flex items-center gap-1.5 rounded-full luxe-surface px-4 py-2 text-xs font-display font-semibold text-[#F7F3E6] hover:border-[#F2C14E]/50 transition cursor-pointer"
          >
            Share Card
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Spent */}
        <div className="luxe-gold-surface rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#F2C14E] font-semibold">
            <span>Total 2026 Spend</span>
            <span className="inline-flex items-center gap-0.5">
              {totals.isMoreThanLastYear ? (
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
              )}
              {totals.yoyPercent}% YoY
            </span>
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3E6] mt-3 tabular-nums">
            <AnimatedNumber value={totals.totalSpent} formatter={formatINR} duration={0.9} />
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-2">
            {totals.transactionCount} transactions • Avg {formatINR(totals.avgPerTx)}
          </p>
        </div>

        {/* Net Saved */}
        <div className="luxe-surface rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
            <span>Net 2026 Savings</span>
            <Flame className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
          </div>
          <div
            className={`font-display text-3xl sm:text-4xl font-bold mt-3 tabular-nums ${
              savings.totalSaved >= 0 ? 'text-[#34D399]' : 'text-[#FB7185]'
            }`}
          >
            {savings.totalSaved >= 0 ? '+' : ''}
            {formatINR(savings.totalSaved)}
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-2">
            {savings.positiveMonthsCount}/12 surplus months • {savings.longestStreak}m streak
          </p>
        </div>

        {/* UPI Pulse */}
        <div className="luxe-surface rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
            <span>UPI Adoption</span>
            <QrCode className="w-3.5 h-3.5 text-[#F2C14E]" aria-hidden="true" />
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3E6] mt-3 tabular-nums">
            {upiAndChai.upiPercent}%
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-2">
            {upiAndChai.upiCount} QR scans totaling {formatCompactINR(upiAndChai.upiTotal)}
          </p>
        </div>

        {/* Peak Single Expense */}
        <div className="luxe-surface rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
            <span>Biggest Single Tap</span>
            <Crown className="w-3.5 h-3.5 text-[#F2C14E]" aria-hidden="true" />
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#F2C14E] mt-3 tabular-nums">
            {mostExpensiveDay ? formatINR(mostExpensiveDay.transaction.amount) : '₹0'}
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-2 truncate">
            {mostExpensiveDay
              ? `${mostExpensiveDay.transaction.merchant} • ${mostExpensiveDay.formattedDate}`
              : 'No data'}
          </p>
        </div>
      </div>

      {/* Main Middle Bento: Category Breakdown + Savings Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Breakdown & Donut */}
        <section className="lg:col-span-7 luxe-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#7FA0FF] font-semibold">
                Category Breakdown
              </p>
              <h3 className="font-display text-xl font-bold text-[#F7F3E6]">
                Where your money went
              </h3>
            </div>
            {topCategory && (
              <span className="rounded-full bg-[#F2C14E]/15 border border-[#F2C14E]/35 px-3 py-1 text-[11px] font-display font-bold text-[#F2C14E]">
                #1 {topCategory.category} ({topCategory.percentage}%)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            {/* Donut */}
            <div className="sm:col-span-5 relative flex items-center justify-center">
              <svg width="184" height="184" viewBox="0 0 184 184" className="-rotate-90">
                <circle
                  cx="92"
                  cy="92"
                  r={radius}
                  fill="none"
                  stroke="rgba(247, 243, 230, 0.08)"
                  strokeWidth={strokeWidth}
                />
                {slices.map((slice, idx) => {
                  const isDimmed = selectedCat && selectedCat !== slice.category;
                  return (
                    <motion.circle
                      key={slice.category}
                      cx="92"
                      cy="92"
                      r={radius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={selectedCat === slice.category ? strokeWidth + 3 : strokeWidth}
                      strokeDashoffset={slice.offset}
                      onClick={() =>
                        setSelectedCat((prev) => (prev === slice.category ? null : slice.category))
                      }
                      className="cursor-pointer transition-opacity"
                      initial={{ opacity: 0, strokeDasharray: `0 ${circumference}` }}
                      animate={{
                        opacity: isDimmed ? 0.35 : 1,
                        strokeDasharray: `${slice.dashLength} ${circumference}`,
                      }}
                      transition={{ delay: 0.1 + idx * 0.06, duration: 0.55 }}
                    />
                  );
                })}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-8">
                <span className="text-[10px] uppercase tracking-wider text-[#7FA0FF] font-semibold truncate max-w-[100px]">
                  {activeDonutItem ? activeDonutItem.category : 'Total'}
                </span>
                <span className="font-display text-xl font-bold text-[#F7F3E6] tabular-nums">
                  {formatCompactINR(activeDonutItem ? activeDonutItem.total : totals.totalSpent)}
                </span>
              </div>
            </div>

            {/* Interactive Bar List */}
            <div className="sm:col-span-7 space-y-3">
              {topFiveBars.map((item) => {
                const widthPct = Math.max(12, Math.round((item.total / maxBarTotal) * 100));
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => onJumpToTransactions({ category: item.category })}
                    className="w-full text-left space-y-1 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#F7F3E6] group-hover:text-[#F2C14E] transition-colors flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.category}
                      </span>
                      <span className="font-display font-bold text-[#F7F3E6]/90 tabular-nums">
                        {formatINR(item.total)}{' '}
                        <span className="text-[#7FA0FF] font-normal">({item.percentage}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F7F3E6]/8 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 group-hover:brightness-110"
                        style={{ width: `${widthPct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </button>
                );
              })}
              <p className="text-[11px] text-[#F7F3E6]/50 pt-1">
                Click any category bar to inspect its transactions in the Ledger.
              </p>
            </div>
          </div>
        </section>

        {/* Savings Runway Waveform */}
        <section className="lg:col-span-5 luxe-surface rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#7FA0FF] font-semibold">
                Monthly Cashflow
              </p>
              <h3 className="font-display text-xl font-bold text-[#F7F3E6]">
                Savings Streak ({savings.streakRange})
              </h3>
            </div>
          </div>

          <div>
            <svg viewBox={`0 0 ${waveW} ${waveH}`} className="w-full h-auto overflow-visible">
              <defs>
                <linearGradient id="overviewSavingsArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F2C14E" stopOpacity="0.35" />
                  <stop offset="55%" stopColor="#34D399" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#FB7185" stopOpacity="0.18" />
                </linearGradient>
              </defs>
              <line
                x1={padX}
                y1={zeroY}
                x2={waveW - padX}
                y2={zeroY}
                stroke="rgba(247,243,230,0.22)"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <path d={areaPath} fill="url(#overviewSavingsArea)" />
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#F2C14E"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {points.map((p, idx) => (
                <circle
                  key={p.label}
                  cx={p.x}
                  cy={p.y}
                  r={selectedMonthIdx === idx ? 6 : 4}
                  fill={p.isPositive ? '#F2C14E' : '#FB7185'}
                  stroke="#050E36"
                  strokeWidth="1.5"
                  className="cursor-pointer"
                  onClick={() => setSelectedMonthIdx(idx)}
                />
              ))}
            </svg>

            <div className="grid grid-cols-12 text-center mt-2">
              {savings.months.map((m, idx) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setSelectedMonthIdx((prev) => (prev === idx ? null : idx))}
                  className={`py-1 rounded text-[10px] font-display font-bold cursor-pointer transition ${
                    selectedMonthIdx === idx
                      ? 'bg-[#F2C14E] text-[#0A1B5E]'
                      : m.isPositive
                        ? 'text-[#F7F3E6]/75 hover:text-[#F2C14E]'
                        : 'text-[#FB7185]'
                  }`}
                >
                  {m.label[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="hairline-t pt-3 text-xs flex items-center justify-between gap-2 text-[#F7F3E6]/75">
            {selectedMonth ? (
              <>
                <span>
                  <strong className="text-[#F7F3E6]">{selectedMonth.label}:</strong> In{' '}
                  {formatINR(selectedMonth.income)} • Out {formatINR(selectedMonth.spent)}
                </span>
                <span
                  className={`font-display font-bold tabular-nums ${
                    selectedMonth.isPositive ? 'text-[#34D399]' : 'text-[#FB7185]'
                  }`}
                >
                  {selectedMonth.isPositive ? '+' : ''}
                  {formatINR(selectedMonth.saved)}
                </span>
              </>
            ) : (
              <span>Click any month node above to inspect inflow vs. outflow.</span>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Row: Top Merchants, Chai Habit, Money Archetype */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Top 3 Merchants */}
        <section className="luxe-surface rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#F7F3E6]">Top Merchants</h3>
            <span className="text-[10px] uppercase tracking-wider text-[#7FA0FF]">By visits</span>
          </div>
          <div className="divide-y divide-[#F7F3E6]/10">
            {upiAndChai.topMerchants.map((m, idx) => (
              <button
                key={m.merchant}
                type="button"
                onClick={() => onJumpToTransactions({ query: m.merchant })}
                className="w-full py-2.5 flex items-center justify-between gap-2 text-left group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-display text-xs font-bold text-[#F2C14E] w-4">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F7F3E6] group-hover:text-[#F2C14E] truncate">
                      {m.merchant}
                    </div>
                    <div className="text-[11px] text-[#F7F3E6]/55">{m.count} orders</div>
                  </div>
                </div>
                <span className="font-display text-sm font-bold text-[#F2C14E] tabular-nums">
                  {formatINR(m.total)}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Chai Count Spotlight */}
        <section className="luxe-surface rounded-3xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#F2C14E] font-semibold">
                Campus Ritual
              </p>
              <h3 className="font-display text-lg font-bold text-[#F7F3E6] mt-0.5">
                Chai &amp; Snacks Meter
              </h3>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#F2C14E]/15 flex items-center justify-center text-[#F2C14E]">
              <Coffee className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>

          <div>
            <div className="font-display text-4xl font-bold text-[#F2C14E] tabular-nums">
              {upiAndChai.chaiCount}{' '}
              <span className="text-base font-normal text-[#F7F3E6]/70">runs</span>
            </div>
            <p className="text-xs text-[#F7F3E6]/65 mt-1">
              Totaling {formatINR(upiAndChai.chaiSpend)} across tapris &amp; canteen breaks.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onJumpToTransactions({ category: 'Chai and Snacks' })}
            className="text-left text-xs font-display font-semibold text-[#7FA0FF] hover:text-[#F2C14E] transition cursor-pointer"
          >
            View all chai runs →
          </button>
        </section>

        {/* Money Personality Teaser */}
        <section className="luxe-gold-surface rounded-3xl p-5 flex items-center gap-4">
          <PersonalityBadgeIllustration archetypeId={personality.id} size={76} />
          <div className="min-w-0 space-y-1">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#F2C14E] font-semibold block">
              Your Archetype
            </span>
            <h3 className="font-display text-lg font-bold text-[#F7F3E6] leading-tight">
              {personality.title}
            </h3>
            <p className="text-xs text-[#F7F3E6]/75 line-clamp-2">{personality.tagline}</p>
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              className="text-[11px] font-display font-bold text-[#F2C14E] hover:underline pt-0.5 cursor-pointer"
            >
              See spending habits →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
