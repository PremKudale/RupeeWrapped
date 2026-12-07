import { CATEGORIES, CATEGORY_COLORS } from '../data/transactions.js';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const FULL_DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT_DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Formats an integer amount in Indian Rupees (e.g. ₹1,64,250).
 * @param {number} amount
 * @returns {string}
 */
export function formatINR(amount) {
  const rounded = Math.round(amount || 0);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}₹${inrFormatter.format(Math.abs(rounded))}`;
}

/**
 * Formats a compact Indian Rupee figure (e.g. ₹1.6L or ₹18.5k).
 * @param {number} amount
 * @returns {string}
 */
export function formatCompactINR(amount) {
  const abs = Math.abs(amount || 0);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return formatINR(amount);
}

/**
 * Formats 24-hour clock integer (0-23) into readable 12-hour string like "10 pm".
 * @param {number} hour
 * @returns {string}
 */
export function formatHourLabel(hour) {
  if (hour === 0) return '12 am';
  if (hour === 12) return '12 pm';
  if (hour < 12) return `${hour} am`;
  return `${hour - 12} pm`;
}

/**
 * Computes headline spend totals and YoY comparison.
 */
export function computeTotals(transactions, lastYearTotal) {
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const transactionCount = transactions.length;
  const avgPerTx = transactionCount > 0 ? Math.round(totalSpent / transactionCount) : 0;

  const diff = totalSpent - lastYearTotal;
  const yoyPercent = lastYearTotal > 0 ? Math.round((Math.abs(diff) / lastYearTotal) * 100) : 0;

  return {
    totalSpent,
    lastYearTotal,
    transactionCount,
    avgPerTx,
    yoyPercent,
    isMoreThanLastYear: diff >= 0,
  };
}

/**
 * Computes category totals, percentages, and sorted ranking.
 */
export function computeCategoryBreakdown(transactions) {
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0) || 1;
  const map = new Map();

  for (const tx of transactions) {
    const existing = map.get(tx.category) || {
      category: tx.category,
      total: 0,
      count: 0,
      color: CATEGORY_COLORS[tx.category] || '#7FA0FF',
    };
    existing.total += tx.amount;
    existing.count += 1;
    map.set(tx.category, existing);
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      percentage: Math.round((item.total / totalSpent) * 100),
      exactPercentage: (item.total / totalSpent) * 100,
    }))
    .sort((a, b) => b.total - a.total);
}

/**
 * Returns a playful quip matched to the single largest spend.
 */
function getExpensiveDayQuip(tx) {
  if (tx.category === 'Shopping') {
    return 'Cart said "treat yourself", bank balance said "ouch". Worth it though.';
  }
  if (tx.category === 'Food') {
    return 'Was it a feast for the whole hostel wing or just a really bold craving?';
  }
  if (tx.category === 'Transport') {
    return 'Surge pricing saw you coming from three semesters away.';
  }
  return 'One tap. Zero hesitation. Legendary damage to the monthly budget.';
}

/**
 * Finds the single largest transaction and total spend on that calendar day.
 */
export function computeMostExpensiveDay(transactions) {
  if (!transactions.length) return null;

  let maxTx = transactions[0];
  const dayTotals = new Map();

  for (const tx of transactions) {
    const dayKey = tx.date.slice(0, 10);
    dayTotals.set(dayKey, (dayTotals.get(dayKey) || 0) + tx.amount);
    if (tx.amount > maxTx.amount) {
      maxTx = tx;
    }
  }

  const parsed = new Date(maxTx.date);
  const formattedDate = parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const weekday = parsed.toLocaleDateString('en-IN', { weekday: 'long' });
  const dayKey = maxTx.date.slice(0, 10);

  return {
    transaction: maxTx,
    formattedDate,
    weekday,
    dayTotal: dayTotals.get(dayKey) || maxTx.amount,
    quip: getExpensiveDayQuip(maxTx),
  };
}

/**
 * Builds a 7x24 heatmap matrix (Mon=0..Sun=6, Hour=0..23) and locates peak slot.
 */
export function computeHeatmap(transactions) {
  const matrix = Array.from({ length: 7 }, (_, dayIdx) =>
    Array.from({ length: 24 }, (_, hour) => ({
      dayIdx,
      dayShort: SHORT_DAY_NAMES[dayIdx],
      dayFull: FULL_DAY_NAMES[dayIdx],
      hour,
      count: 0,
      total: 0,
    }))
  );

  let maxCount = 0;
  let maxSpend = 0;
  let peakCell = matrix[0][0];

  for (const tx of transactions) {
    const d = new Date(tx.date);
    // Convert JS getDay() (Sun=0..Sat=6) to Mon=0..Sun=6
    const dayIdx = (d.getDay() + 6) % 7;
    const hour = d.getHours();
    const cell = matrix[dayIdx][hour];
    cell.count += 1;
    cell.total += tx.amount;

    if (cell.count > maxCount || (cell.count === maxCount && cell.total > peakCell.total)) {
      maxCount = cell.count;
      peakCell = cell;
    }
    if (cell.total > maxSpend) {
      maxSpend = cell.total;
    }
  }

  // Weekend (Fri evening + Sat + Sun) share
  let weekendSpend = 0;
  let totalSpend = 0;
  for (const tx of transactions) {
    const d = new Date(tx.date);
    const dow = d.getDay();
    totalSpend += tx.amount;
    if (dow === 0 || dow === 6 || (dow === 5 && d.getHours() >= 18)) {
      weekendSpend += tx.amount;
    }
  }

  const peakLabel = `${peakCell.dayFull} ${formatHourLabel(peakCell.hour)}`;

  return {
    matrix,
    days: SHORT_DAY_NAMES,
    maxCount: Math.max(1, maxCount),
    maxSpend: Math.max(1, maxSpend),
    peakCell,
    peakLabel,
    callout: `${peakLabel}, we see you`,
    weekendSharePercent: totalSpend > 0 ? Math.round((weekendSpend / totalSpend) * 100) : 0,
  };
}

/**
 * Computes UPI adoption, top 3 merchants by transaction frequency/spend, and chai habit metrics.
 */
export function computeUpiAndChai(transactions) {
  const upiTxs = transactions.filter((tx) => tx.method === 'UPI');
  const upiCount = upiTxs.length;
  const upiPercent = transactions.length > 0 ? Math.round((upiCount / transactions.length) * 100) : 0;
  const upiTotal = upiTxs.reduce((sum, tx) => sum + tx.amount, 0);

  const merchantMap = new Map();
  for (const tx of transactions) {
    const entry = merchantMap.get(tx.merchant) || {
      merchant: tx.merchant,
      category: tx.category,
      count: 0,
      total: 0,
    };
    entry.count += 1;
    entry.total += tx.amount;
    merchantMap.set(tx.merchant, entry);
  }

  const allMerchantsByCount = Array.from(merchantMap.values()).sort(
    (a, b) => b.count - a.count || b.total - a.total
  );
  const allMerchantsBySpend = Array.from(merchantMap.values()).sort(
    (a, b) => b.total - a.total || b.count - a.count
  );

  // Top 3 merchants ranked by visit count so student daily staples shine
  const topMerchants = allMerchantsByCount.slice(0, 3);

  // Chai count: every chai/snack run + canteen snack runs counted cleanly
  const chaiTxs = transactions.filter((tx) => tx.category === 'Chai and Snacks');
  const chaiStallTxs = transactions.filter((tx) =>
    tx.merchant.toLowerCase().includes('chai')
  );
  const chaiCount = chaiTxs.length;
  const chaiStallCount = chaiStallTxs.length;
  const chaiSpend = chaiTxs.reduce((sum, tx) => sum + tx.amount, 0);

  return {
    upiCount,
    upiPercent,
    upiTotal,
    topMerchants,
    topMerchantBySpend: allMerchantsBySpend[0] || null,
    chaiCount,
    chaiStallCount,
    chaiSpend,
  };
}

/**
 * Computes monthly income vs spend, net savings, and longest positive savings streak.
 */
export function computeSavingsStreak(transactions, monthlyIncome) {
  const spentByMonth = Array(12).fill(0);
  for (const tx of transactions) {
    const monthIdx = new Date(tx.date).getMonth();
    spentByMonth[monthIdx] += tx.amount;
  }

  const months = MONTH_NAMES.map((label, idx) => {
    const incomeObj = monthlyIncome.find((m) => m.month === idx);
    const income = incomeObj ? incomeObj.income : 0;
    const spent = spentByMonth[idx];
    const saved = income - spent;
    return {
      month: idx,
      label,
      income,
      spent,
      saved,
      isPositive: saved > 0,
    };
  });

  let bestLen = 0;
  let bestStart = 0;
  let bestEnd = 0;
  let curLen = 0;
  let curStart = 0;

  months.forEach((m, idx) => {
    if (m.isPositive) {
      if (curLen === 0) curStart = idx;
      curLen += 1;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
        bestEnd = idx;
      }
    } else {
      curLen = 0;
    }
  });

  const positiveMonthsCount = months.filter((m) => m.isPositive).length;
  const totalIncome = months.reduce((sum, m) => sum + m.income, 0);
  const totalSaved = months.reduce((sum, m) => sum + m.saved, 0);

  const streakRange =
    bestLen > 1
      ? `${months[bestStart].label} – ${months[bestEnd].label}`
      : bestLen === 1
        ? months[bestStart].label
        : 'None yet';

  return {
    months,
    positiveMonthsCount,
    longestStreak: bestLen,
    streakRange,
    totalIncome,
    totalSaved,
  };
}

const ARCHETYPES = {
  MIDNIGHT_FOODIE: {
    id: 'midnight-foodie',
    title: 'The Midnight Foodie',
    tagline: 'Swiggy knows your hostel gate better than the warden.',
    description:
      'Your cravings clock in right after 10 pm, turning late-night food delivery into a sacred weekend ritual.',
  },
  CHAI_LOYALIST: {
    id: 'chai-loyalist',
    title: 'The Chai Loyalist',
    tagline: 'Powered by cutting chai and post-lecture tapri wisdom.',
    description:
      'Every deadline, hangout, and minor inconvenience was solved with a hot cup from the corner chai stall.',
  },
  WEEKEND_SPENDER: {
    id: 'weekend-spender',
    title: 'The Weekend Spender',
    tagline: 'Mon–Thu minimalist. Fri–Sun main character.',
    description:
      'You keep it disciplined through weekday classes, then let your wallet breathe the moment Friday evening hits.',
  },
  SUBSCRIPTION_COLLECTOR: {
    id: 'subscription-collector',
    title: 'The Subscription Collector',
    tagline: 'Auto-pay is your love language.',
    description:
      'Streams, student plans, and recurring perks keep your digital life running smoothly on autopilot every month.',
  },
  QUIET_SAVER: {
    id: 'quiet-saver',
    title: 'The Quiet Saver',
    tagline: 'Low-key flex: ending the month with money left over.',
    description:
      'While everyone else waits for the next allowance alert, you consistently stack quiet surpluses month after month.',
  },
};

/**
 * Classifies the user into one of 5 Money Personalities based on data signals.
 */
export function computePersonality(transactions, totals, heatmap, upiAndChai, savings) {
  const lateNightFoodCount = transactions.filter((tx) => {
    const h = new Date(tx.date).getHours();
    return tx.category === 'Food' && (h >= 22 || h <= 1);
  }).length;

  const subCount = transactions.filter((tx) => tx.category === 'Subscriptions').length;
  const savingsRate = savings.totalIncome > 0 ? savings.totalSaved / savings.totalIncome : 0;

  const scores = [
    {
      archetype: ARCHETYPES.MIDNIGHT_FOODIE,
      score: lateNightFoodCount * 2.4 + (heatmap.peakCell.hour >= 21 ? 25 : 0),
    },
    {
      archetype: ARCHETYPES.CHAI_LOYALIST,
      score: upiAndChai.chaiCount * 1.4,
    },
    {
      archetype: ARCHETYPES.WEEKEND_SPENDER,
      score: heatmap.weekendSharePercent * 1.6,
    },
    {
      archetype: ARCHETYPES.SUBSCRIPTION_COLLECTOR,
      score: subCount * 2.8,
    },
    {
      archetype: ARCHETYPES.QUIET_SAVER,
      score: savingsRate > 0.25 ? savings.positiveMonthsCount * 12 : savings.positiveMonthsCount * 5,
    },
  ];

  scores.sort((a, b) => b.score - a.score);
  return scores[0].archetype;
}

/**
 * Master pure aggregator returning every insight needed by all 10 slides.
 */
export function computeAllInsights(transactions, monthlyIncome, lastYearTotal) {
  const totals = computeTotals(transactions, lastYearTotal);
  const categories = computeCategoryBreakdown(transactions);
  const topCategory = categories[0] || null;
  const mostExpensiveDay = computeMostExpensiveDay(transactions);
  const heatmap = computeHeatmap(transactions);
  const upiAndChai = computeUpiAndChai(transactions);
  const savings = computeSavingsStreak(transactions, monthlyIncome);
  const personality = computePersonality(transactions, totals, heatmap, upiAndChai, savings);

  return {
    totals,
    categories,
    topCategory,
    mostExpensiveDay,
    heatmap,
    upiAndChai,
    savings,
    personality,
  };
}

/**
 * Parses a user-uploaded CSV (date, merchant, category, amount, method) into transactions.
 * Ignores malformed lines safely and normalizes categories to known buckets.
 */
export function parseTransactionsCsv(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idxDate = header.findIndex((h) => h.includes('date'));
  const idxMerchant = header.findIndex((h) => h.includes('merchant') || h.includes('desc') || h.includes('name'));
  const idxCategory = header.findIndex((h) => h.includes('cat'));
  const idxAmount = header.findIndex((h) => h.includes('amount') || h.includes('amt') || h.includes('inr'));
  const idxMethod = header.findIndex((h) => h.includes('method') || h.includes('mode'));

  if (idxAmount === -1) return [];

  const parsed = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const rawAmt = Number(String(cols[idxAmount] || '').replace(/[₹,\s]/g, ''));
    if (!Number.isFinite(rawAmt) || rawAmt <= 0) continue;

    const rawDate = idxDate >= 0 ? cols[idxDate] : '';
    const d = rawDate ? new Date(rawDate) : new Date(2026, (i - 1) % 12, ((i * 3) % 27) + 1, 18, 0);
    const safeDate = Number.isNaN(d.getTime())
      ? new Date(2026, (i - 1) % 12, ((i * 3) % 27) + 1, 18, 0)
      : d;

    const rawCat = idxCategory >= 0 ? cols[idxCategory] : 'Misc';
    const matchedCat =
      CATEGORIES.find((c) => c.toLowerCase() === rawCat.toLowerCase()) || 'Misc';

    const merchant = (idxMerchant >= 0 && cols[idxMerchant]) || 'Local Merchant';
    const method = (idxMethod >= 0 && cols[idxMethod]) || 'UPI';

    parsed.push({
      id: `CSV-2026-${String(parsed.length + 1).padStart(3, '0')}`,
      date: safeDate.toISOString().slice(0, 19),
      merchant,
      category: matchedCat,
      amount: Math.round(rawAmt),
      method,
    });
  }

  return parsed.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Pure What-If Habit Simulator & 2027 Monthly Budget Planner.
 * Computes exact annual rupee savings from real transaction patterns, 5-year SIP growth,
 * and monthly category caps tailored to the student's target allowance.
 */
export function computeWhatIfPlan(
  transactions,
  categories,
  {
    cutLateNightFoodPct = 50,
    cutChaiPct = 25,
    cutShoppingPct = 30,
    cutSubsPct = 50,
    monthlyAllowance = 10000,
    targetSavingsPct = 20,
  } = {}
) {
  const lateFoodTotal = transactions
    .filter((tx) => {
      const h = new Date(tx.date).getHours();
      return tx.category === 'Food' && (h >= 21 || h <= 1);
    })
    .reduce((sum, tx) => sum + tx.amount, 0);

  const chaiTotal = transactions
    .filter((tx) => tx.category === 'Chai and Snacks')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const shoppingTotal = transactions
    .filter((tx) => tx.category === 'Shopping')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const subsTotal = transactions
    .filter((tx) => tx.category === 'Subscriptions')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const levers = [
    {
      id: 'late-food',
      label: 'Trim late-night Swiggy/Zomato',
      baseSpend: lateFoodTotal,
      pct: cutLateNightFoodPct,
      saved: Math.round((lateFoodTotal * cutLateNightFoodPct) / 100),
    },
    {
      id: 'chai',
      label: 'Brew hostel chai more often',
      baseSpend: chaiTotal,
      pct: cutChaiPct,
      saved: Math.round((chaiTotal * cutChaiPct) / 100),
    },
    {
      id: 'shopping',
      label: '48-hr pause on impulse carts',
      baseSpend: shoppingTotal,
      pct: cutShoppingPct,
      saved: Math.round((shoppingTotal * cutShoppingPct) / 100),
    },
    {
      id: 'subs',
      label: 'Share or pause unused subs',
      baseSpend: subsTotal,
      pct: cutSubsPct,
      saved: Math.round((subsTotal * cutSubsPct) / 100),
    },
  ];

  const annualHabitSavings = levers.reduce((sum, l) => sum + l.saved, 0);
  const monthlyHabitSavings = Math.round(annualHabitSavings / 12);

  // 5-year SIP projection at 12% p.a. compounded monthly
  const r = 0.12 / 12;
  const n = 60;
  const sipFiveYearValue =
    monthlyHabitSavings > 0
      ? Math.round(monthlyHabitSavings * ((Math.pow(1 + r, n) - 1) / r) * (1 + r))
      : 0;

  // 2027 Monthly Allowance Budget Guardrails
  const targetMonthlySave = Math.round((monthlyAllowance * targetSavingsPct) / 100);
  const spendableMonthlyBudget = Math.max(0, monthlyAllowance - targetMonthlySave);
  const total2026MonthlyAvg =
    transactions.reduce((sum, tx) => sum + tx.amount, 0) / 12 || 1;

  const categoryBudgets = categories.slice(0, 5).map((cat) => {
    const monthlyAvg2026 = Math.round(cat.total / 12);
    const share = cat.total / (total2026MonthlyAvg * 12);
    const recommendedCap = Math.round(spendableMonthlyBudget * share);
    const delta = monthlyAvg2026 - recommendedCap;
    return {
      category: cat.category,
      color: cat.color,
      monthlyAvg2026,
      recommendedCap,
      overBy: delta > 0 ? delta : 0,
    };
  });

  return {
    levers,
    annualHabitSavings,
    monthlyHabitSavings,
    sipFiveYearValue,
    targetMonthlySave,
    spendableMonthlyBudget,
    categoryBudgets,
  };
}

