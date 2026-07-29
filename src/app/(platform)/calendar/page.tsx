'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Radio, Zap, Plus, Check, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface CalendarEvent {
  id: string;
  title: string;
  type: 'broadcast' | 'automation' | 'followup';
  date: string; // YYYY-MM-DD
  time: string;
  target: string;
}

export default function CalendarPage() {
  const { addToast } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  // Events will be populated from broadcasts/automations once backend integration is complete
  const [events] = useState<CalendarEvent[]>([]);


  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const today = () => setCurrentDate(new Date());

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blankDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Broadcast & Automation Calendar</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Visualize all scheduled dispatches, automated triggers, and follow-up nudges
          </p>
        </div>

        {/* View mode switcher */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-bold">
            {(['month', 'week', 'day'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={cn(
                  'px-3 py-1 rounded-lg capitalize transition-all',
                  viewMode === m ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <button onClick={today} className="px-3 py-1.5 bg-[#25D366] hover:bg-[#1db854] text-white text-xs font-bold rounded-xl shadow-2xs">
            Today
          </button>
        </div>
      </div>

      {/* Calendar Navigation Bar */}
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-600">
            <ChevronLeft size={16} />
          </button>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            {monthNames[month]} {year}
          </h3>
          <button onClick={nextMonth} className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-600">
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#25D366]" /> Broadcasts</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Automations</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Follow-ups</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="card p-4 sm:p-5 overflow-hidden">
        <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400 border-b border-slate-100 pb-3 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {blankDays.map((i) => (
            <div key={`blank_${i}`} className="min-h-[90px] p-2 bg-slate-50/40 rounded-2xl border border-transparent" />
          ))}

          {daysArray.map((d) => {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const dayEvents = events.filter((e) => e.date === dateStr);
            const isToday = d === 28 && month === 6;

            return (
              <div
                key={d}
                className={cn(
                  'min-h-[100px] p-2 rounded-2xl border transition-all space-y-1',
                  isToday ? 'bg-[#F0FDF4] border-[#25D366]/50 shadow-2xs' : 'bg-white border-slate-100 hover:border-slate-200'
                )}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className={cn('w-5 h-5 rounded-full flex items-center justify-center', isToday ? 'bg-[#25D366] text-white' : 'text-slate-700')}>
                    {d}
                  </span>
                </div>

                <div className="space-y-1">
                  {dayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => addToast({ title: ev.title, description: `${ev.time} · ${ev.target}`, type: 'info' })}
                      className={cn(
                        'p-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all line-clamp-1',
                        ev.type === 'broadcast' && 'bg-[#DCFCE7] text-[#15803D] border border-emerald-200',
                        ev.type === 'automation' && 'bg-indigo-50 text-indigo-700 border border-indigo-100',
                        ev.type === 'followup' && 'bg-amber-50 text-amber-800 border border-amber-200'
                      )}
                    >
                      {ev.time} {ev.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
