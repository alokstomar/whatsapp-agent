'use client';
import { useState } from 'react';
import { Bell, Moon, Sun, Menu, Bot, Search, Check, Radio, Zap, MessageSquare } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { usePathname } from 'next/navigation';
import GlobalSearchModal from '../common/GlobalSearchModal';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/inbox': 'Inbox',
  '/employees': 'Employees',
  '/automation': 'Automation',
  '/broadcast': 'Broadcast',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: 'broadcast' | 'automation' | 'message';
  read: boolean;
}

export default function Topbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, setMobileNavOpen, addToast } = useAppStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Notifications will be populated from real backend events via Socket.IO
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);


  const title = Object.entries(PAGE_TITLES).find(([path]) =>
    pathname.startsWith(path)
  )?.[1] ?? 'WhatsApp Agent';

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast({ title: 'Notifications Cleared', type: 'success' });
  };

  return (
    <>
      <header className="h-14 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-5 shrink-0 z-30">
        <div className="flex items-center gap-3">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>

          <div className="flex items-center gap-2">
            <div className="md:hidden w-6 h-6 rounded-md bg-[#25D366] flex items-center justify-center">
              <Bot size={13} className="text-white" />
            </div>
            <h1 className="text-[15px] font-semibold text-slate-900">{title}</h1>
          </div>
        </div>

        {/* Universal Search Bar Trigger */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl text-slate-400 text-xs transition-all w-64 justify-between"
        >
          <div className="flex items-center gap-2">
            <Search size={14} className="text-slate-400" />
            <span className="font-medium text-slate-400">Search platform...</span>
          </div>
          <kbd className="text-[10px] font-extrabold bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-500">
            ⌘K
          </kbd>
        </button>

        <div className="flex items-center gap-2 relative">
          {/* Notification bell */}
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors"
            aria-label="Notifications"
          >
            <Bell size={16} className="text-slate-500" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#25D366] ring-2 ring-white" />
            )}
          </button>

          {/* Notification Popover Dropdown */}
          {isNotifOpen && (
            <div className="absolute top-10 right-0 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Notifications ({unreadCount})</span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[10.5px] font-bold text-[#25D366] hover:underline">
                    Mark All Read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-3 text-xs space-y-0.5 ${n.read ? 'opacity-60 bg-white' : 'bg-emerald-50/30'}`}>
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{n.title}</span>
                      <span className="text-[9.5px] font-normal text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Theme toggle */}
          <button
            onClick={() => {
              toggleTheme();
              addToast({
                title: 'Theme Switched',
                description: `Switched to ${theme === 'light' ? 'dark' : 'light'} mode.`,
                type: 'info',
              });
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon size={16} className="text-slate-500" />
            ) : (
              <Sun size={16} className="text-slate-500" />
            )}
          </button>

          {/* User avatar */}
          <div className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center shadow-sm">
            <span className="text-white text-[11px] font-semibold">B</span>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
