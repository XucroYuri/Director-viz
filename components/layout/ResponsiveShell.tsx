
import React from 'react';

interface Props {
  leftSlot: React.ReactNode;
  rightSlot: React.ReactNode;
  children: React.ReactNode;
  isNavOpen: boolean;
  isSidebarOpen: boolean;
  onDismissOverlays?: () => void;
}

export const ResponsiveShell: React.FC<Props> = ({ 
  leftSlot, 
  rightSlot, 
  children, 
  isNavOpen, 
  isSidebarOpen,
  onDismissOverlays
}) => {
  return (
    <div className="flex h-[100dvh] w-full overflow-hidden workspace-shell relative phase-enter">
      {/* Sequence Timeline (Left) */}
      <div className={`
        fixed inset-y-0 left-0 z-[100] w-[90vw] max-w-[22rem] sm:w-72 transform transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) bg-theme-glass backdrop-blur-xl border-r border-theme-subtle
        lg:relative lg:translate-x-0 ${isNavOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        {leftSlot}
      </div>

      {/* Main Workspace (Center) */}
      <main className="flex-1 flex flex-col min-w-0 bg-theme-canvas relative border-x-0 lg:border-x border-theme-subtle shadow-inner">
        {children}
      </main>

      {/* Config Panel (Right) */}
      <div className={`
        fixed inset-y-0 right-0 z-[100] w-[92vw] max-w-[24rem] sm:w-80 transform transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) bg-theme-glass backdrop-blur-xl border-l border-theme-subtle shadow-2xl
        lg:relative lg:translate-x-0 lg:shadow-none ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {rightSlot}
      </div>

      {/* Universal Overlay (Mobile Focus) */}
      {(isNavOpen || isSidebarOpen) && (
        <div 
          className="fixed inset-0 bg-theme-overlay backdrop-blur-sm z-[90] lg:hidden animate-in fade-in duration-500" 
          onClick={onDismissOverlays}
        />
      )}
    </div>
  );
};
