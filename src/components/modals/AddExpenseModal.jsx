import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { CATEGORIES } from '../../data/transactions';

/**
 * Modal for logging a new 2026 expense from anywhere in the app.
 */
export function AddExpenseModal({ isOpen, onClose, onAddTransaction }) {
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [method, setMethod] = useState('UPI');
  const [date, setDate] = useState('2026-12-07');
  const [time, setTime] = useState('21:30');

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmt = Math.round(Number(amount));
    if (!merchant.trim() || !Number.isFinite(numericAmt) || numericAmt <= 0) return;

    onAddTransaction({
      id: `USR-2026-${Date.now().toString().slice(-4)}`,
      date: `${date}T${time}:00`,
      merchant: merchant.trim(),
      category,
      amount: numericAmt,
      method,
      isUserAdded: true,
    });

    setMerchant('');
    setAmount('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#02071A]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-[#091854] border border-[#F7F3E6]/18 p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#F2C14E] font-semibold">
                  New Entry
                </p>
                <h2 className="font-display text-xl font-bold text-[#F7F3E6]">
                  Log an Expense
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close add expense modal"
                className="w-8 h-8 rounded-full luxe-surface flex items-center justify-center text-[#F7F3E6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#7FA0FF] font-semibold mb-1.5">
                  Merchant / Description
                </label>
                <input
                  type="text"
                  required
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  placeholder="e.g. Swiggy, Chai stall, Metro Card"
                  className="w-full rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3.5 py-2.5 text-sm text-[#F7F3E6] placeholder:text-[#F7F3E6]/35 focus:outline-none focus:border-[#F2C14E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#7FA0FF] font-semibold mb-1.5">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="250"
                    className="w-full rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3.5 py-2.5 text-sm text-[#F7F3E6] placeholder:text-[#F7F3E6]/35 focus:outline-none focus:border-[#F2C14E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#7FA0FF] font-semibold mb-1.5">
                    Method
                  </label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="w-full rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-3 py-2.5 text-sm text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 sm:col-span-1">
                  <label className="block text-[11px] uppercase tracking-wider text-[#7FA0FF] font-semibold mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-2.5 py-2.5 text-sm text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11px] uppercase tracking-wider text-[#7FA0FF] font-semibold mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    min="2026-01-01"
                    max="2026-12-31"
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-2.5 py-2.5 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] uppercase tracking-wider text-[#7FA0FF] font-semibold mb-1.5">
                    Time
                  </label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl bg-[#040B29]/70 border border-[#F7F3E6]/15 px-2.5 py-2.5 text-xs text-[#F7F3E6] focus:outline-none focus:border-[#F2C14E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F2C14E] py-3 text-sm font-display font-bold text-[#0A1B5E] shadow-[0_8px_24px_rgba(242,193,78,0.3)] hover:brightness-105 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Save Expense to 2026 Ledger
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
