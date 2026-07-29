'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Zap,
  Radio,
  FileText,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

const MOBILE_NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dash' },
  { href: '/inbox', icon: MessageSquare, label: 'Inbox' },
  { href: '/employees', icon: Users, label: 'Staff' },
  { href: '/teams', icon: Users, label: 'Teams' },
  { href: '/automation', icon: Zap, label: 'Auto' },
  { href: '/broadcast', icon: Radio, label: 'Broadcast' },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { conversations } = useAppStore();
  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white/95 backdrop-blur-md border-t border-slate-100 flex items-center justify-around px-1 z-40 shadow-lg">
      {MOBILE_NAV.map(({ href, icon: Icon, label }) => {
        const active = pathname.startsWith(href);
        const isInbox = href === '/inbox';

        return (
          <Link key={href} href={href} className="flex-1">
            <div
              className={cn(
                'flex flex-col items-center justify-center py-1 transition-all relative',
                active ? 'text-[#25D366]' : 'text-slate-400 hover:text-slate-600'
              )}
            >
              <div className="relative">
                <Icon size={18} className={cn(active && 'scale-110')} />
                {isInbox && totalUnread > 0 && (
                  <span className="absolute -top-1 -right-2 text-[9px] font-bold text-white bg-[#25D366] rounded-full px-1 min-w-[14px] h-[14px] flex items-center justify-center">
                    {totalUnread}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium mt-0.5">{label}</span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
