import { useMemo, useState } from 'react';
import { formatHourLabel, formatINR } from '../../utils/insights';
import { PersonalityBadgeIllustration } from '../PersonalityBadge';

/**
 * Analytics & Spending Patterns view:
 *  - Interactive 7x24 Spending Clock Heatmap
 *  - Payment Method Breakdown (UPI vs Card vs Cash)
 *  - Monthly Spend Trend (Jan–Dec)
 *  - Money Personality Diagnostic Card
 */
export function AnalyticsView({ transactions, insights }) {
  const { heatmap, savings, personality, totals, upiAndChai } = insights;
  const [selectedCell, setSelectedCell] = useState(null);
  const activeCell = selectedCell || heatmap.peakCell;

  // Payment method stats
  const methodStats = useMemo(() => {
    const map = new Map();
    for (const tx of transactions) {
      const entry = map.get(tx.method) || { method: tx.method, count: 0, total: 0 };
      entry.count += 1;
      entry.total += tx.amount;
      map.set(tx.method, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [transactions]);

  // Late-night count for diagnostic card
  const lateNightCount = useMemo(
    () =>
      transactions.filter((tx) => {
        const h = new Date(tx.date).getHours();
        return tx.category === 'Food' && (h >= 22 || h <= 1);
      }).length,
    [transactions]
  );

  const maxMonthlySpent = Math.max(...savings.months.map((m) => m.spent), 1);

  const getDotStyle = (cell) => {
    const isPeak = cell.dayIdx === heatmap.peakCell.dayIdx && cell.hour === heatmap.peakCell.hour;
    const isSelected =
      selectedCell && cell.dayIdx === selectedCell.dayIdx && cell.hour === selectedCell.hour;
    if (isSelected) {
      return { backgroundColor: '#34D399', boxShadow: '0 0 12px rgba(52, 211, 153, 0.9)' };
    }
    if (isPeak) {
      return { backgroundColor: '#F2C14E', boxShadow: '0 0 12px rgba(242, 193, 78, 0.9)' };
    }
    if (cell.count === 0) return { backgroundColor: 'rgba(247, 243, 230, 0.08)' };
    const ratio = cell.count / heatmap.maxCount;
    if (ratio > 0.65) return { backgroundColor: '#7FA0FF' };
    if (ratio > 0.3) return { backgroundColor: 'rgba(127, 160, 255, 0.55)' };
    return { backgroundColor: 'rgba(127, 160, 255, 0.25)' };
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7FA0FF]">
          Behavioral Insights
        </p>
        <h2 className="font-display text-3xl font-bold tracking-tight text-[#F7F3E6] mt-1">
          Spending{' '}
          <span className="font-editorial italic font-normal text-4xl text-[#F2C14E]">
            Analytics
          </span>
        </h2>
      </div>

      {/* Top Grid: 7x24 Heatmap + Personality Diagnostic */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive 7x24 Heatmap */}
        <section className="lg:col-span-7 luxe-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#F7F3E6]">
                7×24 Spending Clock
              </h3>
              <p className="text-xs text-[#F7F3E6]/65">
                Peak: <strong className="text-[#F2C14E]">{heatmap.peakLabel}</strong> • Tap any dot
                to inspect
              </p>
            </div>
            <div className="rounded-2xl bg-[#040B29]/65 border border-[#F7F3E6]/12 px-3.5 py-2 text-right">
              <div className="text-[10px] uppercase tracking-wider text-[#7FA0FF] font-semibold">
                {activeCell.dayFull} {formatHourLabel(activeCell.hour)}
              </div>
              <div className="font-display text-sm font-bold text-[#F2C14E] tabular-nums">
                {activeCell.count} orders • {formatINR(activeCell.total)}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {heatmap.matrix.map((row, dayIdx) => (
              <div key={heatmap.days[dayIdx]} className="flex items-center gap-2.5">
                <span className="w-7 text-[11px] font-medium text-[#F7F3E6]/60 shrink-0">
                  {heatmap.days[dayIdx]}
                </span>
                <div
                  className="flex-1 grid gap-1 items-center"
                  style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
                >
                  {row.map((cell, hourIdx) => {
                    const isPeak =
                      cell.dayIdx === heatmap.peakCell.dayIdx &&
                      cell.hour === heatmap.peakCell.hour;
                    const isSelected =
                      selectedCell &&
                      cell.dayIdx === selectedCell.dayIdx &&
                      cell.hour === selectedCell.hour;
                    return (
                      <button
                        key={hourIdx}
                        type="button"
                        onClick={() => setSelectedCell(cell)}
                        title={`${cell.dayFull} ${formatHourLabel(cell.hour)}: ${cell.count} orders`}
                        aria-label={`${cell.dayFull} ${formatHourLabel(cell.hour)}: ${cell.count} orders`}
                        className={`aspect-square rounded-full transition-transform hover:scale-125 cursor-pointer ${
                          isPeak || isSelected ? 'ring-1 ring-[#F7F3E6] scale-125' : ''
                        }`}
                        style={getDotStyle(cell)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-7 shrink-0" />
            <div className="flex-1 flex justify-between text-[10px] text-[#F7F3E6]/45">
              <span>12 AM</span>
              <span>6 AM</span>
              <span>12 PM</span>
              <span>6 PM</span>
              <span>11 PM</span>
            </div>
          </div>
        </section>

        {/* Collectible Personality Diagnostic */}
        <section className="lg:col-span-5 luxe-gold-surface rounded-3xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-4">
            <PersonalityBadgeIllustration archetypeId={personality.id} size={92} />
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#F2C14E] font-semibold">
                Money Personality
              </span>
              <h3 className="font-display text-2xl font-bold text-[#F7F3E6] mt-0.5">
                {personality.title}
              </h3>
              <p className="font-editorial italic text-lg text-[#F2C14E] leading-snug">
                {personality.tagline}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#F7F3E6]/80">{personality.description}</p>

          <div className="grid grid-cols-2 gap-3 hairline-t pt-4">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#7FA0FF] font-semibold block">
                Weekend Share
              </span>
              <span className="font-display text-xl font-bold text-[#F7F3E6] tabular-nums">
                {heatmap.weekendSharePercent}%
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#7FA0FF] font-semibold block">
                Late-Night Food
              </span>
              <span className="font-display text-xl font-bold text-[#F7F3E6] tabular-nums">
                {lateNightCount} orders
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#7FA0FF] font-semibold block">
                Chai Runs
              </span>
              <span className="font-display text-xl font-bold text-[#F7F3E6] tabular-nums">
                {upiAndChai.chaiCount}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#7FA0FF] font-semibold block">
                Avg Spend / Tx
              </span>
              <span className="font-display text-xl font-bold text-[#F7F3E6] tabular-nums">
                {formatINR(totals.avgPerTx)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Grid: Monthly Spend Bar Chart + Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Spend Bars */}
        <section className="lg:col-span-8 luxe-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-[#F7F3E6]">
                Monthly Spend Pace (Jan – Dec)
              </h3>
              <p className="text-xs text-[#F7F3E6]/60">
                Gold bars mark months where spend exceeded monthly allowance
              </p>
            </div>
          </div>

          <div className="h-48 flex items-end gap-2 sm:gap-3 pt-4">
            {savings.months.map((m) => {
              const heightPct = Math.max(8, Math.round((m.spent / maxMonthlySpent) * 100));
              const isDeficit = !m.isPositive;
              return (
                <div key={m.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[9px] font-display font-bold text-[#F7F3E6]/70 tabular-nums hidden sm:inline">
                    {Math.round(m.spent / 1000)}k
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      title={`${m.label}: Spent ${formatINR(m.spent)} / Income ${formatINR(m.income)}`}
                      className="w-full rounded-t-xl transition-all duration-500"
                      style={{
                        height: `${heightPct}%`,
                        background: isDeficit
                          ? 'linear-gradient(180deg, #F2C14E 0%, #FB7185 100%)'
                          : 'linear-gradient(180deg, #7FA0FF 0%, rgba(127,160,255,0.35) 100%)',
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-display font-semibold text-[#F7F3E6]/70">
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Payment Methods */}
        <section className="lg:col-span-4 luxe-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#F7F3E6]">Payment Methods</h3>
          <div className="space-y-4">
            {methodStats.map((item) => {
              const pct =
                totals.totalSpent > 0 ? Math.round((item.total / totals.totalSpent) * 100) : 0;
              return (
                <div key={item.method} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F7F3E6]">
                      {item.method}{' '}
                      <span className="text-[#F7F3E6]/50 font-normal">({item.count} tx)</span>
                    </span>
                    <span className="font-display font-bold text-[#F2C14E] tabular-nums">
                      {formatINR(item.total)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F7F3E6]/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7FA0FF]"
                      style={{
                        width: `${Math.max(4, pct)}%`,
                        backgroundColor: item.method === 'UPI' ? '#F2C14E' : '#7FA0FF',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
