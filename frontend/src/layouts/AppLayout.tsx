import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { WebSocketProvider } from '@/context/WebSocketContext';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export function AppLayout() {
  return (
    <WebSocketProvider>
      <div className="min-h-screen flex bg-ivory-100 dark:bg-slate-950">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Mobile Offcanvas Drawer */}
        <MobileDrawer />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <ErrorBoundary>
            <TopNav />
          </ErrorBoundary>
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </WebSocketProvider>
  );
}
