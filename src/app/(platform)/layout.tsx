'use client';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import ToastContainer from '@/components/ui/Toast';
import FloatingAIAssistant from '@/components/common/FloatingAIAssistant';

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-screen overflow-hidden relative">
      {/* Sidebar */}
      <Sidebar />

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        <Topbar />
        <main className="flex-1 overflow-auto bg-slate-50/50 pb-14 md:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileBottomNav />

      {/* Floating AI Executive Assistant Widget */}
      <FloatingAIAssistant />

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
}
