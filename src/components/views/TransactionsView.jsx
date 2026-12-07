import { useMemo, useState } from 'react';
import { Download, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_COLORS } from '../../data/transactions';
import { formatINR } from '../../utils/insights';

const MONTHS = ['All', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Full-featured Transactions Ledger view with search, category/month/method filters,
 * sorting, CSV export, and user-entry management.
 */
export function TransactionsView({
  transactions,
  filterState,
  onChangeFilter,
  onOpenAddExpense,
  onDeleteTransaction,
}) {
  const [sortBy, setSortBy] = useState('date-desc'); // 'date-desc' | 'amt-desc' | 'amt-asc'

  const { query = '', category = 'All', method = 'All', month = 'All' } = filterState;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        const matchCat = category === 'All' || tx.category === category;
        const matchMethod = method === 'All' || tx.method === method;
        const txMonthIdx = new Date(tx.date).getMonth();
        const matchMonth = month === 'All' || MONTHS[txMonthIdx + 1] === month;
        const matchQuery =
          !q ||
          tx.merchant.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          tx.id.toLowerCase().includes(q) ||
          tx.date.slice(0, 10).includes(q);
        return matchCat && matchMethod && matchMonth && matchQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'amt-desc') return b.amount - a.amount;
        if (sortBy === 'amt-asc') return a.amount - b.amount;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
  }, [transactions, query, category, method, month, sortBy]);

  const filteredSum = useMemo(
    () => filtered.reduce((sum, tx) => sum + tx.amount, 0),
    [filtered]
  );

  const handleExportCsv = () => {
    const rows = [
      'id,date,merchant,category,amount,method',
      ...filtered.map(
        (tx) => `${tx.id},${tx.date},"${tx.merchant.replace(/"/g, '""')}",${tx.category},${tx.amount},${tx.method}`
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'money-wrapped-ledger-2026.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7FA0FF]">
            Searchable Expense Log
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#F7F3E6] mt-1">
            2026{' '}
            <span className="font-editorial italic font-normal text-4xl text-[#F2C14E]">
              Transactions
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full luxe-surface px-3.5 py-2 text-xs font-display font-semibold text-[#F7F3E6] hover:border-[#F2C14E]/50 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#7FA0FF]" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C14E] px-4 py-2 text-xs font-display font-bold text-[#0A1B5E] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="luxe-surface rounded-3xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#F7F3E6]/45 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onChangeFilter({ ...filterState, query: e.target.value })}
              placeholder="Search merchant, date, or ID..."
              aria-label="Search transactions"
              className="w-full rounded-2xl bg-[#040B29]/70 border border-[#F7F3E6]/15 pl-10 pr-3.5 py-2 text-xs text-[#F7F3E6] placeholder:text-[#F7F3E6]/40 focus:outline-none focus:border-[#F2C14E]"
            />
          </div>

          {/* Month Filter */}
          <div className="md:col-span-2">
            <select
              value={month}
              aria-label="Filter by month"
              onChange={(e) => onChangeFilter({ ...filterState, month: e.target.value })}
              className="w-full rounded-2xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3 py-2 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m === 'All' ? 'All Months' : m}
                </option>
              ))}
            </select>
          </div>

          {/* Method Filter */}
          <div className="md:col-span-2">
            <select
              value={method}
              aria-label="Filter by payment method"
              onChange={(e) => onChangeFilter({ ...filterState, method: e.target.value })}
              className="w-full rounded-2xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3 py-2 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#F2C14E] shrink-0" aria-hidden="true" />
            <select
              value={sortBy}
              aria-label="Sort transactions"
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-2xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3 py-2 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
            >
              <option value="date-desc">Newest First</option>
              <option value="amt-desc">Highest Amount</option>
              <option value="amt-asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {['All', ...CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeFilter({ ...filterState, category: cat })}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#F2C14E] text-[#0A1B5E] font-bold'
                    : 'bg-[#F7F3E6]/8 text-[#F7F3E6]/75 hover:bg-[#F7F3E6]/14'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#F7F3E6]/75">
        <span>
          Showing <strong className="text-[#F7F3E6]">{filtered.length}</strong> of{' '}
          {transactions.length} transactions
        </span>
        <div className="flex items-center gap-4">
          {(query || category !== 'All' || method !== 'All' || month !== 'All') && (
            <button
              type="button"
              onClick={() =>
                onChangeFilter({ query: '', category: 'All', method: 'All', month: 'All' })
              }
              className="text-[#7FA0FF] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
          <span>
            Filtered Total:{' '}
            <strong className="font-display text-sm text-[#F2C14E] tabular-nums">
              {formatINR(filteredSum)}
            </strong>
          </span>
        </div>
      </div>

      {/* Ledger Table / Rows */}
      <div className="luxe-surface rounded-3xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 text-center text-sm text-[#F7F3E6]/55">
            No matching transactions found. Try clearing your filters.
          </div>
        ) : (
          <div className="divide-y divide-[#F7F3E6]/10">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F7F3E6]/4 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[tx.category] || '#7FA0FF' }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm sm:text-base font-bold text-[#F7F3E6] truncate">
                        {tx.merchant}
                      </span>
                      {tx.isUserAdded && (
                        <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-2 py-0.5 text-[9px] font-semibold text-[#34D399] uppercase">
                          Added
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#F7F3E6]/55 mt-0.5">
                      {tx.date.replace('T', ' • ').slice(0, 18)} • {tx.category} • {tx.method}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-display text-base font-bold text-[#F2C14E] tabular-nums">
                    {formatINR(tx.amount)}
                  </span>
                  {tx.isUserAdded && (
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label={`Delete ${tx.merchant}`}
                      className="p-1.5 rounded-full text-[#F7F3E6]/45 hover:text-[#FB7185] hover:bg-[#FB7185]/10 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
