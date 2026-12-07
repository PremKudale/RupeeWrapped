import {
  BarChart3,
  Compass,
  Database,
  LayoutDashboard,
  ListOrdered,
  Plus,
  Sparkles,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'planner', label: '2027 Plan', icon: Compass },
  { id: 'wrapped', label: 'Wrapped Card', icon: Sparkles },
];

/**
 * Responsive application shell with desktop sidebar, top action bar, and mobile bottom tabs.
 */
export function AppShell({
  activeTab,
  onChangeTab,
  userName,
  activeDatasetLabel,
  transactionCount,
  onOpenAddExpense,
  onOpenDataModal,
  children,
}) {
  return (
    <div className="min-h-dvh w-full bg-[#040B29] text-[#F7F3E6] flex relative overflow-x-hidden">
      {/* Subtle atmospheric background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/4 w-[560px] h-[560px] rounded-full bg-[#1C3BB8]/20 blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-40 right-1/5 w-[480px] h-[480px] rounded-full bg-[#F2C14E]/10 blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 film-grain opacity-[0.03]"
      />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-[#F7F3E6]/10 bg-[#050E36]/80 backdrop-blur-xl px-5 py-6 sticky top-0 h-dvh z-20">
        <div className="space-y-8">
          {/* Brand */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#F2C14E] shadow-[0_0_10px_#F2C14E]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F2C14E]">
                Campus Finance
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F7F3E6]">
              Money{' '}
              <span className="font-editorial italic font-normal text-[28px] text-[#F2C14E]">
                Wrapped
              </span>
            </h1>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Main navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#F2C14E] text-[#0A1B5E] font-display font-bold shadow-[0_8px_24px_rgba(242,193,78,0.25)]'
                      : 'text-[#F7F3E6]/75 hover:bg-[#F7F3E6]/8 hover:text-[#F7F3E6]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Profile / Dataset Footer */}
        <div className="space-y-3 pt-4 hairline-t">
          <button
            type="button"
            onClick={onOpenDataModal}
            className="w-full text-left rounded-2xl luxe-surface p-3.5 hover:border-[#F2C14E]/45 transition cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#7FA0FF] font-semibold">
              <span>Active Dataset</span>
              <Database className="w-3 h-3 text-[#F2C14E]" aria-hidden="true" />
            </div>
            <div className="font-display text-sm font-bold text-[#F7F3E6] mt-1 truncate">
              {userName || 'Prem'}
            </div>
            <div className="text-[11px] text-[#F7F3E6]/60 truncate">
              {activeDatasetLabel} • {transactionCount} tx
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10 pb-20 lg:pb-8">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 backdrop-blur-xl bg-[#040B29]/75 border-b border-[#F7F3E6]/10 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Mobile Brand */}
              <div className="lg:hidden flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#F2C14E] shrink-0" />
                <span className="font-display text-lg font-bold text-[#F7F3E6] truncate">
                  Money <span className="font-editorial italic text-[#F2C14E] font-normal">Wrapped</span>
                </span>
              </div>

              {/* Desktop Page Title */}
              <div className="hidden lg:block">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
                  2026 Personal Finance Workspace
                </span>
              </div>
            </div>

            {/* Global Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenDataModal}
                className="inline-flex items-center gap-1.5 rounded-full luxe-surface px-3 py-1.5 text-xs font-medium text-[#F7F3E6]/85 hover:border-[#F2C14E]/50 transition cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-[#7FA0FF]" aria-hidden="true" />
                <span className="hidden sm:inline">Switch / CSV</span>
                <span className="sm:hidden">CSV</span>
              </button>

              <button
                type="button"
                onClick={onOpenAddExpense}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C14E] px-3.5 py-1.5 text-xs font-display font-bold text-[#0A1B5E] shadow-[0_6px_18px_rgba(242,193,78,0.28)] hover:brightness-105 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Expense</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active View Canvas */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#050E36]/92 backdrop-blur-xl border-t border-[#F7F3E6]/12 px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition cursor-pointer ${
                  isActive ? 'text-[#F2C14E]' : 'text-[#F7F3E6]/55 hover:text-[#F7F3E6]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="text-[10px] font-medium mt-1 truncate max-w-full">
                  {item.id === 'transactions' ? 'Ledger' : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
