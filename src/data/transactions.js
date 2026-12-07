/**
 * Deterministic seeded PRNG (Mulberry32) and synthetic 2026 transaction generators
 * for "Money Wrapped" — supporting multiple Indian college student personas
 * plus sample CSV templates for client-side data import.
 */

export const CATEGORIES = [
  'Food',
  'Chai and Snacks',
  'Transport',
  'Shopping',
  'Subscriptions',
  'Education',
  'Entertainment',
  'Rent and Bills',
  'Misc',
];

export const CATEGORY_COLORS = {
  Food: '#F2C14E',
  'Chai and Snacks': '#FF9F68',
  Transport: '#7FA0FF',
  Shopping: '#C084FC',
  Subscriptions: '#34D399',
  Education: '#38BDF8',
  Entertainment: '#FB7185',
  'Rent and Bills': '#94A3B8',
  Misc: '#FDE68A',
};

export const MONTHLY_INCOME = [
  { month: 0, label: 'Jan', income: 9200 },
  { month: 1, label: 'Feb', income: 9500 },
  { month: 2, label: 'Mar', income: 6200 },
  { month: 3, label: 'Apr', income: 9500 },
  { month: 4, label: 'May', income: 11500 },
  { month: 5, label: 'Jun', income: 12000 },
  { month: 6, label: 'Jul', income: 11500 },
  { month: 7, label: 'Aug', income: 7500 },
  { month: 8, label: 'Sep', income: 9600 },
  { month: 9, label: 'Oct', income: 10500 },
  { month: 10, label: 'Nov', income: 9500 },
  { month: 11, label: 'Dec', income: 10200 },
];

export const LAST_YEAR_TOTAL = 96400;

function createRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function formatLocalIso(year, monthIndex, day, hour, minute) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}T${pad2(hour)}:${pad2(minute)}:00`;
}

/**
 * Generates transactions parameterized by student lifestyle preset.
 */
function generatePresetTransactions({
  seed,
  chaiRuns = 72,
  lateFoodCount = 48,
  lateHourTarget = 22,
  lateDayTarget = 5,
  shoppingSpendScale = 1,
  billBase = [1850, 2250],
  includeFestiveSpike = true,
  extraSubs = false,
}) {
  const rng = createRng(seed);
  const txs = [];
  let seq = 1;

  const pushTx = ({ month, day, hour, minute, merchant, category, amount, method = 'UPI' }) => {
    const maxDay = daysInMonth(2026, month);
    const safeDay = Math.min(Math.max(1, day), maxDay);
    txs.push({
      id: `tx_${String(seq++).padStart(3, '0')}`,
      date: formatLocalIso(2026, month, safeDay, hour, minute),
      merchant,
      category,
      amount: Math.round(amount),
      method,
    });
  };

  // 1. Recurring monthly bills & subscriptions
  for (let m = 0; m < 12; m++) {
    pushTx({
      month: m,
      day: randInt(rng, 2, 5),
      hour: randInt(rng, 10, 14),
      minute: randInt(rng, 0, 59),
      merchant: 'Jio & Hostel Bills',
      category: 'Rent and Bills',
      amount: randInt(rng, billBase[0], billBase[1]),
      method: 'UPI',
    });

    pushTx({
      month: m,
      day: 7,
      hour: 9,
      minute: randInt(rng, 10, 45),
      merchant: 'Spotify',
      category: 'Subscriptions',
      amount: 59,
      method: 'UPI',
    });

    pushTx({
      month: m,
      day: 14,
      hour: 11,
      minute: randInt(rng, 5, 50),
      merchant: 'Netflix',
      category: 'Subscriptions',
      amount: 199,
      method: rng() > 0.35 ? 'Card' : 'UPI',
    });

    if (extraSubs && m % 2 === 0) {
      pushTx({
        month: m,
        day: 19,
        hour: 13,
        minute: 15,
        merchant: 'YouTube Premium',
        category: 'Subscriptions',
        amount: 89,
        method: 'UPI',
      });
    }
  }

  // 2. Chai & Snacks habit
  const chaiMerchants = ['Chai stall', 'Raju Chai Tapri', 'College canteen'];
  for (let i = 0; i < chaiRuns; i++) {
    const month = Math.floor((i / chaiRuns) * 12);
    const day = randInt(rng, 1, daysInMonth(2026, month));
    const merchant = rng() < 0.7 ? 'Chai stall' : pick(rng, chaiMerchants);
    const hour = rng() < 0.6 ? 17 : randInt(rng, 9, 11);
    const amount = merchant === 'College canteen' ? randInt(rng, 45, 110) : randInt(rng, 15, 40);
    pushTx({
      month,
      day,
      hour,
      minute: randInt(rng, 0, 59),
      merchant,
      category: 'Chai and Snacks',
      amount,
      method: rng() < 0.92 ? 'UPI' : 'Cash',
    });
  }

  // 3. Food delivery habit
  for (let i = 0; i < lateFoodCount; i++) {
    const month = i % 12;
    const targetDow = i < Math.ceil(lateFoodCount * 0.45) ? lateDayTarget : pick(rng, [5, 6, 0]);
    const candidates = [];
    const totalDays = daysInMonth(2026, month);
    for (let d = 1; d <= totalDays; d++) {
      if (new Date(2026, month, d).getDay() === targetDow) {
        candidates.push(d);
      }
    }
    const day = pick(rng, candidates);
    const hour =
      targetDow === lateDayTarget && rng() < 0.78
        ? lateHourTarget
        : lateHourTarget >= 21
          ? pick(rng, [22, 23, 0])
          : pick(rng, [18, 19, 20]);
    const merchant = rng() < 0.58 ? 'Swiggy' : 'Zomato';
    const amount = randInt(rng, 220, 540);
    pushTx({
      month,
      day,
      hour,
      minute: randInt(rng, 5, 55),
      merchant,
      category: 'Food',
      amount,
      method: 'UPI',
    });
  }

  // 4. Campus meals & kirana
  for (let i = 0; i < 42; i++) {
    const month = i % 12;
    const day = randInt(rng, 1, daysInMonth(2026, month));
    const isCanteen = rng() < 0.6;
    pushTx({
      month,
      day,
      hour: randInt(rng, 12, 20),
      minute: randInt(rng, 0, 59),
      merchant: isCanteen ? 'College canteen' : pick(rng, ['Local kirana', 'Blinkit', 'Swiggy']),
      category: isCanteen ? 'Food' : rng() < 0.55 ? 'Food' : 'Misc',
      amount: isCanteen ? randInt(rng, 90, 210) : randInt(rng, 140, 380),
      method: rng() < 0.9 ? 'UPI' : 'Cash',
    });
  }

  // 5. Transport
  const transportMerchants = ['Rapido', 'Uber', 'Ola', 'Metro Card'];
  for (let i = 0; i < 28; i++) {
    const month = i % 12;
    const day = randInt(rng, 1, daysInMonth(2026, month));
    const merchant = pick(rng, transportMerchants);
    const amount =
      merchant === 'Rapido'
        ? randInt(rng, 45, 115)
        : merchant === 'Metro Card'
          ? randInt(rng, 200, 400)
          : randInt(rng, 140, 390);
    pushTx({
      month,
      day,
      hour: randInt(rng, 8, 21),
      minute: randInt(rng, 0, 59),
      merchant,
      category: 'Transport',
      amount,
      method: 'UPI',
    });
  }

  // 6. Education, Entertainment, Shopping
  const eduItems = [
    { merchant: 'Udemy', min: 449, max: 649 },
    { merchant: 'Print & Xerox', min: 80, max: 260 },
    { merchant: 'Amazon', min: 350, max: 950 },
  ];
  for (let i = 0; i < 9; i++) {
    const item = eduItems[i % eduItems.length];
    const month = [0, 1, 2, 4, 7, 7, 8, 9, 10][i];
    pushTx({
      month,
      day: randInt(rng, 4, 24),
      hour: randInt(rng, 11, 19),
      minute: randInt(rng, 0, 59),
      merchant: item.merchant,
      category: 'Education',
      amount: randInt(rng, item.min, item.max),
      method: item.merchant === 'Udemy' ? 'Card' : 'UPI',
    });
  }

  for (let i = 0; i < 10; i++) {
    const month = [0, 1, 2, 3, 5, 7, 8, 9, 10, 11][i];
    pushTx({
      month,
      day: randInt(rng, 6, 26),
      hour: randInt(rng, 17, 21),
      minute: randInt(rng, 0, 59),
      merchant: i % 3 === 0 ? 'College Fest Pass' : 'BookMyShow',
      category: 'Entertainment',
      amount: randInt(rng, 280, 720) * shoppingSpendScale,
      method: 'UPI',
    });
  }

  const shopMerchants = ['Amazon', 'Flipkart', 'Myntra'];
  for (let i = 0; i < 8; i++) {
    const month = [1, 3, 5, 7, 8, 10, 11, 11][i];
    pushTx({
      month,
      day: randInt(rng, 5, 25),
      hour: randInt(rng, 14, 22),
      minute: randInt(rng, 0, 59),
      merchant: pick(rng, shopMerchants),
      category: 'Shopping',
      amount: randInt(rng, 799, 2299) * shoppingSpendScale,
      method: rng() < 0.7 ? 'UPI' : 'Card',
    });
  }

  // 7. October Festive Spike
  if (includeFestiveSpike) {
    const octoberSplurges = [
      { day: 11, hour: 20, merchant: 'Myntra', category: 'Shopping', amount: 3499 * shoppingSpendScale, method: 'UPI' },
      { day: 15, hour: 21, merchant: 'Amazon', category: 'Shopping', amount: 11499 * shoppingSpendScale, method: 'Card' },
      { day: 18, hour: 18, merchant: 'Local kirana', category: 'Food', amount: 1650, method: 'UPI' },
      { day: 21, hour: 19, merchant: 'Flipkart', category: 'Shopping', amount: 2890 * shoppingSpendScale, method: 'UPI' },
      { day: 24, hour: 22, merchant: 'Swiggy', category: 'Food', amount: 1420, method: 'UPI' },
      { day: 26, hour: 16, merchant: 'Uber', category: 'Transport', amount: 1280, method: 'UPI' },
    ];
    for (const item of octoberSplurges) {
      pushTx({
        month: 9,
        day: item.day,
        hour: item.hour,
        minute: randInt(rng, 10, 50),
        merchant: item.merchant,
        category: item.category,
        amount: item.amount,
        method: item.method,
      });
    }
  }

  txs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return txs.map((tx, idx) => ({
    ...tx,
    id: `MW-2026-${String(idx + 1).padStart(3, '0')}`,
  }));
}

export const TRANSACTIONS = generatePresetTransactions({
  seed: 20260815,
});

export const STUDENT_PRESETS = [
  {
    id: 'prem',
    name: 'Prem',
    subtitle: 'Hostel Midnight Foodie',
    monthlyIncome: MONTHLY_INCOME,
    lastYearTotal: LAST_YEAR_TOTAL,
    transactions: TRANSACTIONS,
  },
  {
    id: 'ananya',
    name: 'Ananya',
    subtitle: 'Campus Chai Loyalist',
    monthlyIncome: MONTHLY_INCOME.map((m) => ({ ...m, income: m.income + 1500 })),
    lastYearTotal: 91000,
    transactions: generatePresetTransactions({
      seed: 20260409,
      chaiRuns: 118,
      lateFoodCount: 22,
      lateHourTarget: 17,
      lateDayTarget: 3,
      shoppingSpendScale: 0.75,
      billBase: [1650, 2000],
      extraSubs: true,
    }),
  },
  {
    id: 'kabir',
    name: 'Kabir',
    subtitle: 'Disciplined Quiet Saver',
    monthlyIncome: MONTHLY_INCOME.map((m) => ({ ...m, income: m.income + 3000 })),
    lastYearTotal: 89500,
    transactions: generatePresetTransactions({
      seed: 20261122,
      chaiRuns: 45,
      lateFoodCount: 16,
      lateHourTarget: 20,
      lateDayTarget: 6,
      shoppingSpendScale: 0.45,
      billBase: [1500, 1850],
      includeFestiveSpike: false,
    }),
  },
];

export const SAMPLE_CSV_TEMPLATE = [
  'date,merchant,category,amount,method',
  '2026-01-04T17:20:00,Chai stall,Chai and Snacks,25,UPI',
  '2026-01-08T22:15:00,Swiggy,Food,340,UPI',
  '2026-01-12T10:30:00,Jio & Hostel Bills,Rent and Bills,2100,UPI',
  '2026-02-14T20:45:00,BookMyShow,Entertainment,520,UPI',
  '2026-03-19T14:10:00,Udemy,Education,499,Card',
  '2026-10-15T21:30:00,Amazon,Shopping,4599,Card',
].join('\n');
