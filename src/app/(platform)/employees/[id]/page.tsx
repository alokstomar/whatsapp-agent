'use client';
import { use, useState, useEffect } from 'react';
import { getEmployeeByIdApi } from '@/lib/api';
import { getInitials, getAvatarColor, formatDate, formatTime, cn } from '@/lib/utils';
import { ArrowLeft, Phone, Mail, Building2, Calendar, MessageSquare, BarChart2, Zap, Send, ShieldCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const STATUS_COLORS: Record<string, string> = {
  online: 'bg-emerald-100 text-emerald-700',
  away: 'bg-amber-100 text-amber-700',
  busy: 'bg-red-100 text-red-700',
  offline: 'bg-slate-100 text-slate-500',
};

export default function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [employee, setEmployee] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEmployee() {
      setLoading(true);
      try {
        const data = await getEmployeeByIdApi(id);
        setEmployee(data);
      } catch (err: any) {
        setError(err.message || 'Employee not found');
      } finally {
        setLoading(false);
      }
    }
    loadEmployee();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-24 space-y-3">
        <Loader2 size={32} className="text-[#25D366] animate-spin" />
        <p className="text-sm font-semibold text-slate-500">Loading employee record from database...</p>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-24 space-y-3">
        <p className="text-sm font-semibold text-slate-600">Employee not found or failed to load.</p>
        <Link href="/employees" className="text-[#25D366] text-xs font-bold hover:underline">
          ← Back to Employees Directory
        </Link>
      </div>
    );
  }

  const avatarColor = getAvatarColor(employee.name);

  const stats = [
    { label: 'Total Messages', value: employee.totalMessages ?? 0, icon: MessageSquare, color: '#25D366', bg: '#DCFCE7' },
    { label: 'This Month', value: employee.messagesThisMonth ?? 0, icon: BarChart2, color: '#6366F1', bg: '#EEF2FF' },
    { label: 'Avg Reply Time', value: `${employee.avgReplyMinutes ?? 10}m`, icon: MessageSquare, color: '#F59E0B', bg: '#FEF3C7' },
    { label: 'Conversations', value: employee.conversationsTotal ?? 0, icon: MessageSquare, color: '#3B82F6', bg: '#DBEAFE' },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-[1100px] mx-auto space-y-5">
      {/* Back Link */}
      <Link href="/employees" className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors w-fit">
        <ArrowLeft size={14} /> Back to Employees Directory
      </Link>

      {/* Profile Header & Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-2xs" style={{ background: avatarColor }}>
                {getInitials(employee.name)}
              </div>
              <span className={`status-dot absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 ${employee.status}`} style={{ borderWidth: 2 }} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">{employee.name}</h2>
                <span className={cn('text-[10.5px] font-bold px-2.5 py-0.5 rounded-full capitalize', STATUS_COLORS[employee.status] || STATUS_COLORS.online)}>
                  {employee.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{employee.designation} · {employee.department}</p>
              <div className="flex items-center gap-4 mt-2 text-xs font-mono text-slate-500">
                <span className="flex items-center gap-1.5"><Phone size={13} className="text-slate-400" /> {employee.phone}</span>
                <span className="flex items-center gap-1.5"><Mail size={13} className="text-slate-400" /> {employee.email}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/inbox">
              <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:bg-[#1db854] transition-all shadow-2xs">
                <MessageSquare size={14} /> Open Chat
              </button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg, color }}>
              <Icon size={18} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">{label}</p>
              <p className="text-lg font-bold text-slate-900">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
