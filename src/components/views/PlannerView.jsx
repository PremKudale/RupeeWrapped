import { useMemo, useState } from 'react';
import { Sparkles, Target, TrendingUp } from 'lucide-react';
import { computeWhatIfPlan, formatCompactINR, formatINR } from '../../utils/insights';

const SAMPLE_GOALS = [
  { label: 'Goa Semester Trip', amount: 15000 },
  { label: 'Noise-Cancelling Headphones', amount: 18000 },
  { label: 'Emergency Hostel Buffer', amount: 25000 },
  { label: 'Upgrade Laptop / Tablet', amount: 60000 },
];

/**
 * 2027 Financial Planner & What-If Habit Simulator view.
 */
export function PlannerView({ transactions, categories }) {
  const [cutLateNightFoodPct, setCutLateNightFoodPct] = useState(50);
  const [cutChaiPct, setCutChaiPct] = useState(25);
  const [cutShoppingPct, setCutShoppingPct] = useState(30);
  const [cutSubsPct, setCutSubsPct] = useState(50);

  const [monthlyAllowance, setMonthlyAllowance] = useState(10500);
  const [targetSavingsPct, setTargetSavingsPct] = useState(20);

  const [goalName, setGoalName] = useState('Goa Semester Trip');
  const [goalAmount, setGoalAmount] = useState(15000);

  const plan = useMemo(
    () =>
      computeWhatIfPlan(transactions, categories, {
        cutLateNightFoodPct,
        cutChaiPct,
        cutShoppingPct,
        cutSubsPct,
        monthlyAllowance,
        targetSavingsPct,
      }),
    [
      transactions,
      categories,
      cutLateNightFoodPct,
      cutChaiPct,
      cutShoppingPct,
      cutSubsPct,
      monthlyAllowance,
      targetSavingsPct,
    ]
  );

  const sliderSetters = {
    'late-food': setCutLateNightFoodPct,
    chai: setCutChaiPct,
    shopping: setCutShoppingPct,
    subs: setCutSubsPct,
  };

  const combinedMonthlySave = plan.targetMonthlySave + plan.monthlyHabitSavings;
  const monthsToGoal =
    combinedMonthlySave > 0 ? Math.ceil(goalAmount / combinedMonthlySave) : null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F2C14E]">
          Turn 2026 Insights Into 2027 Action
        </p>
        <h2 className="font-display text-3xl font-bold tracking-tight text-[#F7F3E6] mt-1">
          2027{' '}
          <span className="font-editorial italic font-normal text-4xl text-[#F2C14E]">
            Money Lab
          </span>
        </h2>
      </div>

      {/* Top Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="luxe-gold-surface rounded-3xl p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F2C14E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Habit Tweaks Saved
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3E6] mt-2 tabular-nums">
            +{formatINR(plan.annualHabitSavings)}
            <span className="text-sm font-normal text-[#F7F3E6]/65">/yr</span>
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-1">
            About {formatINR(plan.monthlyHabitSavings)} extra every month
          </p>
        </div>

        <div className="luxe-surface rounded-3xl p-5">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
            5-Year SIP Value (12% p.a.)
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#34D399] mt-2 tabular-nums">
            {formatCompactINR(plan.sipFiveYearValue)}
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-1">
            If you invest your monthly habit savings into an index SIP
          </p>
        </div>

        <div className="luxe-surface rounded-3xl p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
            <Target className="w-3.5 h-3.5 text-[#F2C14E]" aria-hidden="true" />
            Goal Runway: {goalName}
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#F2C14E] mt-2 tabular-nums">
            {monthsToGoal ? `${monthsToGoal} months` : '—'}
          </div>
          <p className="text-xs text-[#F7F3E6]/65 mt-1">
            Saving {formatINR(combinedMonthlySave)}/mo toward {formatINR(goalAmount)}
          </p>
        </div>
      </div>

      {/* Main Two-Column Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: What-If Habit Simulator + Goal Selector */}
        <section className="lg:col-span-6 luxe-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#F7F3E6]">
              What-If Habit Simulator
            </h3>
            <p className="text-xs text-[#F7F3E6]/60">
              Adjust your 2026 habits below to see real annual savings
            </p>
          </div>

          <div className="space-y-4">
            {plan.levers.map((lever) => (
              <div key={lever.id} className="rounded-2xl bg-[#040B29]/55 border border-[#F7F3E6]/10 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[#F7F3E6]">
                    {lever.label}
                  </span>
                  <span className="font-display text-sm font-bold text-[#34D399] tabular-nums">
                    +{formatINR(lever.saved)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={lever.pct}
                    aria-label={lever.label}
                    onChange={(e) => sliderSetters[lever.id](Number(e.target.value))}
                    className="flex-1 accent-[#F2C14E] cursor-pointer"
                  />
                  <span className="w-11 text-right font-display text-xs font-bold text-[#F2C14E] tabular-nums">
                    -{lever.pct}%
                  </span>
                </div>
                <div className="text-[11px] text-[#F7F3E6]/50">
                  2026 baseline: {formatINR(lever.baseSpend)}
                </div>
              </div>
            ))}
          </div>

          {/* Goal Picker */}
          <div className="hairline-t pt-4 space-y-3">
            <h4 className="font-display text-sm font-bold text-[#F7F3E6]">
              Student Goal Target
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_GOALS.map((g) => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => {
                    setGoalName(g.label);
                    setGoalAmount(g.amount);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                    goalName === g.label
                      ? 'bg-[#F2C14E] text-[#0A1B5E] font-bold'
                      : 'bg-[#F7F3E6]/8 text-[#F7F3E6]/75 hover:bg-[#F7F3E6]/14'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                aria-label="Custom goal name"
                className="rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3 py-2 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
              />
              <input
                type="number"
                min="500"
                step="500"
                value={goalAmount}
                onChange={(e) => setGoalAmount(Math.max(500, Number(e.target.value) || 0))}
                aria-label="Custom goal amount"
                className="rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3 py-2 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
              />
            </div>
          </div>
        </section>

        {/* Right: 2027 Allowance & Category Guardrails */}
        <section className="lg:col-span-6 luxe-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#F7F3E6]">
              2027 Allowance &amp; Category Guardrails
            </h3>
            <p className="text-xs text-[#F7F3E6]/60">
              Calibrate monthly pocket money &amp; savings to auto-compute category caps
            </p>
          </div>

          <div className="rounded-2xl bg-[#040B29]/55 border border-[#F7F3E6]/10 p-4 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F7F3E6]/80">2027 Monthly Allowance</span>
                <span className="font-display font-bold text-[#F2C14E] tabular-nums">
                  {formatINR(monthlyAllowance)}
                </span>
              </div>
              <input
                type="range"
                min="6000"
                max="25000"
                step="500"
                value={monthlyAllowance}
                aria-label="2027 Monthly allowance"
                onChange={(e) => setMonthlyAllowance(Number(e.target.value))}
                className="w-full accent-[#F2C14E] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F7F3E6]/80">Target Savings Rate</span>
                <span className="font-display font-bold text-[#34D399] tabular-nums">
                  {targetSavingsPct}% ({formatINR(plan.targetMonthlySave)}/mo)
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                step="5"
                value={targetSavingsPct}
                aria-label="Target savings rate"
                onChange={(e) => setTargetSavingsPct(Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
              <span>Recommended Monthly Caps</span>
              <span>Spendable: {formatINR(plan.spendableMonthlyBudget)}/mo</span>
            </div>

            <div className="divide-y divide-[#F7F3E6]/10">
              {plan.categoryBudgets.map((b) => (
                <div key={b.category} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: b.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#F7F3E6] truncate">
                        {b.category}
                      </div>
                      <div className="text-[11px] text-[#F7F3E6]/55">
                        2026 avg: {formatINR(b.monthlyAvg2026)}/mo
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-display text-base font-bold text-[#F2C14E] tabular-nums">
                      {formatINR(b.recommendedCap)}/mo
                    </div>
                    {b.overBy > 0 ? (
                      <span className="text-[11px] text-[#FB7185] font-medium">
                        trim {formatINR(b.overBy)}/mo
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#34D399] font-medium inline-flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" aria-hidden="true" />
                        on track
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
