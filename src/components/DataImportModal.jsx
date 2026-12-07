import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, FileSpreadsheet, RotateCcw, Upload, Users, X } from 'lucide-react';
import { SAMPLE_CSV_TEMPLATE, STUDENT_PRESETS } from '../data/transactions';
import { parseTransactionsCsv } from '../utils/insights';

/**
 * Responsive centered modal (desktop) / bottom sheet (mobile) for switching personas or importing CSV.
 */
export function DataImportModal({
  isOpen,
  onClose,
  activePresetId,
  isCustomCsv,
  onSelectPreset,
  onImportCsvTransactions,
}) {
  const fileInputRef = useRef(null);
  const [csvText, setCsvText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseTransactionsCsv(text);
      if (parsed.length === 0) {
        setErrorMsg('Could not parse rows. Ensure header has date, merchant, category, amount.');
        return;
      }
      setErrorMsg('');
      onImportCsvTransactions(parsed, file.name);
      onClose();
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    const parsed = parseTransactionsCsv(csvText);
    if (parsed.length === 0) {
      setErrorMsg('Paste valid CSV rows with at least an amount column.');
      return;
    }
    setErrorMsg('');
    onImportCsvTransactions(parsed, 'Custom CSV');
    onClose();
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'money-wrapped-sample-2026.csv';
    link.click();
    URL.revokeObjectURL(url);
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
            className="w-full sm:max-w-lg max-h-[88dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#091854] border border-[#F7F3E6]/18 flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 pt-5 pb-4 hairline-b flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#7FA0FF] font-semibold">
                  100% Client-Side • Private
                </p>
                <h2 className="font-display text-xl font-bold text-[#F7F3E6]">
                  Switch Profile or Import CSV
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close data modal"
                className="w-8 h-8 rounded-full luxe-surface flex items-center justify-center text-[#F7F3E6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 no-scrollbar">
              {/* Student Presets */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F2C14E] font-semibold">
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  Simulated Student Profiles
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {STUDENT_PRESETS.map((preset) => {
                    const active = !isCustomCsv && activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onSelectPreset(preset.id);
                          onClose();
                        }}
                        className={`w-full text-left rounded-2xl px-4 py-3 flex items-center justify-between transition cursor-pointer ${
                          active ? 'luxe-gold-surface' : 'luxe-surface hover:border-[#F7F3E6]/30'
                        }`}
                      >
                        <div>
                          <div className="font-display text-sm font-bold text-[#F7F3E6]">
                            {preset.name}
                          </div>
                          <div className="text-[11px] text-[#F7F3E6]/65">{preset.subtitle}</div>
                        </div>
                        <span className="text-[11px] font-display font-bold text-[#F2C14E]">
                          {active ? 'Active' : `${preset.transactions.length} tx`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CSV Import */}
              <div className="space-y-3 hairline-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#7FA0FF] font-semibold">
                    <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                    Import Your Own CSV
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadSample}
                    className="inline-flex items-center gap-1 text-[11px] text-[#F2C14E] hover:underline cursor-pointer"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    Sample CSV
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-2xl border border-dashed border-[#F2C14E]/45 bg-[#F2C14E]/8 py-3.5 px-4 flex items-center justify-center gap-2 text-xs font-display font-bold text-[#F2C14E] hover:bg-[#F2C14E]/15 transition cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  Upload Bank / UPI CSV File
                </button>

                <textarea
                  rows={4}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder={'Or paste CSV rows:\ndate,merchant,category,amount,method\n2026-04-12T22:10:00,Swiggy,Food,320,UPI'}
                  className="w-full rounded-2xl bg-[#040B29]/75 border border-[#F7F3E6]/15 p-3 text-[11px] font-mono text-[#F7F3E6] placeholder:text-[#F7F3E6]/35 focus:outline-none focus:border-[#F2C14E]"
                />

                {errorMsg && <p className="text-[11px] text-[#FB7185]">{errorMsg}</p>}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePasteImport}
                    disabled={!csvText.trim()}
                    className="flex-1 rounded-full bg-[#F2C14E] py-2.5 text-xs font-display font-bold text-[#0A1B5E] disabled:opacity-40 cursor-pointer"
                  >
                    Load CSV Into App
                  </button>
                  {isCustomCsv && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPreset('prem');
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded-full luxe-surface px-3.5 py-2.5 text-xs font-display font-bold text-[#F7F3E6] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
