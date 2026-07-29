'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Zap,
  Radio,
  Settings,
  FileText,
  ChevronLeft,
  ChevronRight,
  Bot,
  X,
  Calendar as CalendarIcon,
  Folder,
  Copy,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/inbox', icon: MessageSquare, label: 'Inbox' },
  { href: '/employees', icon: Users, label: 'Employees' },
  { href: '/teams', icon: Users, label: 'Teams' },
  { href: '/templates', icon: Copy, label: 'Templates' },
  { href: '/calendar', icon: CalendarIcon, label: 'Calendar' },
  { href: '/media', icon: Folder, label: 'Media' },
  { href: '/automation', icon: Zap, label: 'Automation' },
  { href: '/broadcast', icon: Radio, label: 'Broadcast' },
  { href: '/reports', icon: FileText, label: 'Reports' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar, mobileNavOpen, setMobileNavOpen } = useAppStore();

  return (
    <>
      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileNavOpen(false)}
            className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer Content */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="md:hidden fixed inset-y-0 left-0 w-64 bg-white z-50 shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between h-14 px-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#25D366] flex items-center justify-center shrink-0">
                  <Bot size={16} className="text-white" />
                </div>
                <span className="font-semibold text-sm text-slate-900">WA Agent</span>
              </div>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV.map(({ href, icon: Icon, label }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link key={href} href={href} onClick={() => setMobileNavOpen(false)}>
                    <div
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        active
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'text-slate-600 hover:bg-slate-50'
                      )}
                    >
                      <Icon size={18} className={active ? 'text-[#15803D]' : 'text-slate-500'} />
                      <span>{label}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-100">
              <p className="text-xs text-slate-400 text-center">v1.0 Phase 1 Enterprise Edition</p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar (hidden on mobile) */}
      <motion.aside
        animate={{ width: sidebarOpen ? 220 : 64 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden md:flex relative flex-col h-full bg-white border-r border-slate-100 overflow-hidden shrink-0 z-20"
      >
        {/* Logo */}
        <div className="flex items-center h-14 px-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#25D366] flex items-center justify-center shrink-0 shadow-sm">
              <Bot size={16} className="text-white" />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="font-semibold text-sm text-slate-900 whitespace-nowrap"
                >
                  Whatsapp Agent
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href}>
                <div
                  className={cn(
                    'nav-link',
                    active && 'active',
                    !sidebarOpen && 'justify-center px-0'
                  )}
                  title={!sidebarOpen ? label : undefined}
                >
                  <Icon
                    size={18}
                    className={cn(
                      'shrink-0',
                      active ? 'text-[#15803D]' : 'text-slate-500'
                    )}
                  />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.1 }}
                        className="truncate"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Toggle button */}
        <button
          onClick={toggleSidebar}
          className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors z-30"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <ChevronLeft size={12} className="text-slate-500" />
          ) : (
            <ChevronRight size={12} className="text-slate-500" />
          )}
        </button>

        {/* Bottom: version */}
        <div className="px-3 py-3 border-t border-slate-100">
          <AnimatePresence>
            {sidebarOpen && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                className="text-[10px] text-slate-400 text-center"
              >
                v1.0 Phase 1
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </>
  );
}
