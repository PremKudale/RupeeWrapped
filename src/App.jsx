import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MONTHLY_INCOME, STUDENT_PRESETS } from './data/transactions';
import { computeAllInsights } from './utils/insights';
import { AppShell } from './components/layout/AppShell';
import { OverviewView } from './components/views/OverviewView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { TransactionsView } from './components/views/TransactionsView';
import { PlannerView } from './components/views/PlannerView';
import { WrappedCardView } from './components/views/WrappedCardView';
import { AddExpenseModal } from './components/modals/AddExpenseModal';
import { DataImportModal } from './components/DataImportModal';

export default function App() {
  const defaultPreset = STUDENT_PRESETS[0];

  const [activeTab, setActiveTab] = useState('overview');
  const [activePresetId, setActivePresetId] = useState(defaultPreset.id);
  const [customCsvInfo, setCustomCsvInfo] = useState(null);
  const [addedTransactions, setAddedTransactions] = useState([]);
  const [deletedIds, setDeletedIds] = useState(() => new Set());
  const [userName, setUserName] = useState(defaultPreset.name);

  // Transactions filter state (also populated by drill-downs from Overview)
  const [txFilter, setTxFilter] = useState({
    query: '',
    category: 'All',
    method: 'All',
    month: 'All',
  });

  // Global modals
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);

  const activePreset = useMemo(
    () => STUDENT_PRESETS.find((p) => p.id === activePresetId) || defaultPreset,
    [activePresetId, defaultPreset]
  );

  const activeTransactions = useMemo(() => {
    const base = customCsvInfo ? customCsvInfo.transactions : activePreset.transactions;
    return [...base, ...addedTransactions]
      .filter((tx) => !deletedIds.has(tx.id))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [customCsvInfo, activePreset, addedTransactions, deletedIds]);

  const activeIncome = customCsvInfo ? MONTHLY_INCOME : activePreset.monthlyIncome;
  const activeLastYear = customCsvInfo
    ? Math.round(activeTransactions.reduce((s, tx) => s + tx.amount, 0) * 0.92)
    : activePreset.lastYearTotal;

  const insights = useMemo(
    () => computeAllInsights(activeTransactions, activeIncome, activeLastYear),
    [activeTransactions, activeIncome, activeLastYear]
  );

  const handleSelectPreset = useCallback((presetId) => {
    const found = STUDENT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setCustomCsvInfo(null);
    setAddedTransactions([]);
    setDeletedIds(new Set());
    setActivePresetId(presetId);
    setUserName(found.name);
  }, []);

  const handleImportCsv = useCallback((parsedTxs, fileName) => {
    setAddedTransactions([]);
    setDeletedIds(new Set());
    setCustomCsvInfo({
      label: fileName,
      transactions: parsedTxs,
    });
  }, []);

  const handleAddTransaction = useCallback((tx) => {
    setAddedTransactions((prev) => [...prev, tx]);
  }, []);

  const handleDeleteTransaction = useCallback((id) => {
    setDeletedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handleJumpToTransactions = useCallback(({ category = 'All', query = '' } = {}) => {
    setTxFilter({
      query,
      category,
      method: 'All',
      month: 'All',
    });
    setActiveTab('transactions');
  }, []);

  const activeDatasetLabel = customCsvInfo
    ? customCsvInfo.label
    : activePreset.subtitle;

  return (
    <AppShell
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      userName={userName}
      activeDatasetLabel={activeDatasetLabel}
      transactionCount={activeTransactions.length}
      onOpenAddExpense={() => setIsAddExpenseOpen(true)}
      onOpenDataModal={() => setIsDataModalOpen(true)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {activeTab === 'overview' && (
            <OverviewView
              userName={userName}
              onChangeName={setUserName}
              insights={insights}
              onJumpToTransactions={handleJumpToTransactions}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView transactions={activeTransactions} insights={insights} />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={activeTransactions}
              filterState={txFilter}
              onChangeFilter={setTxFilter}
              onOpenAddExpense={() => setIsAddExpenseOpen(true)}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeTab === 'planner' && (
            <PlannerView
              transactions={activeTransactions}
              categories={insights.categories}
            />
          )}

          {activeTab === 'wrapped' && (
            <WrappedCardView
              userName={userName}
              onChangeName={setUserName}
              insights={insights}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onAddTransaction={handleAddTransaction}
      />

      <DataImportModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        activePresetId={activePresetId}
        isCustomCsv={Boolean(customCsvInfo)}
        onSelectPreset={handleSelectPreset}
        onImportCsvTransactions={handleImportCsv}
      />
    </AppShell>
  );
}
