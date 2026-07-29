'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Calendar, Filter, FileSpreadsheet, Clock, MessageSquare, Printer } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function ReportsPage() {
  const { addToast } = useAppStore();
  const [dateRange, setDateRange] = useState('30');
  const [deptFilter, setDeptFilter] = useState('all');
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = (format: string) => {
    setExporting(format);
    setTimeout(() => {
      setExporting(null);
      addToast({
        title: `${format.toUpperCase()} Export Generated!`,
        description: `Operational_Report_${Date.now()}.${format === 'excel' ? 'xlsx' : format}`,
        type: 'success',
      });
    }, 1200);
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header & Export Format Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Reports & Analytics Suite</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Export enterprise operational logs, staff interaction data & performance analytics
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleExport('excel')}
            disabled={!!exporting}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs font-bold transition-all shadow-2xs disabled:opacity-50"
          >
            <FileSpreadsheet size={14} /> Excel (.xlsx)
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={!!exporting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-2xs disabled:opacity-50"
          >
            <FileText size={14} /> PDF
          </button>
          <button
            onClick={() => handleExport('csv')}
            disabled={!!exporting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all disabled:opacity-50"
          >
            <Download size={14} /> CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
          >
            <Printer size={14} /> Print
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Logged Conversations', value: '—', icon: MessageSquare, color: '#25D366', bg: '#DCFCE7' },
          { label: 'Avg Employee Reply Time', value: '—', icon: Clock, color: '#6366F1', bg: '#EEF2FF' },
          { label: 'Active Automations Logged', value: '—', icon: Calendar, color: '#F59E0B', bg: '#FEF3C7' },
          { label: 'Reports Downloaded', value: '—', icon: FileSpreadsheet, color: '#3B82F6', bg: '#DBEAFE' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs" style={{ background: bg }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <p className="text-base sm:text-lg font-bold text-slate-900">{value}</p>
              <p className="text-[11px] text-slate-400 font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters Bar */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400" />
          <span className="text-xs sm:text-sm text-slate-600 font-semibold">Report Parameters:</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] text-slate-400 uppercase font-semibold">Department:</label>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none text-slate-700 font-medium"
          >
            <option value="all">All Departments</option>
            <option value="sales">Sales</option>
            <option value="operations">Operations</option>
            <option value="hr">HR</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-slate-400" />
          <label className="text-[11px] text-slate-400 uppercase font-semibold">Date Range:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none text-slate-700 font-medium"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
            <option value="365">This year</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      <div className="card p-12 flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center">
          <FileSpreadsheet size={28} className="text-slate-400" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-700">No Report Data Yet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Reports will appear here once conversations and broadcasts are tracked in the system.
            Use the export buttons above to download when data is available.
          </p>
        </div>
      </div>
    </div>
  );
}
