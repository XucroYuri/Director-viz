
import React from 'react';

interface Props {
  leftSlot: React.ReactNode;
  rightSlot: React.ReactNode;
  children: React.ReactNode;
  isNavOpen: boolean;
  isSidebarOpen: boolean;
}

export const ResponsiveShell: React.FC<Props> = ({ 
  leftSlot, 
  rightSlot, 
  children, 
  isNavOpen, 
  isSidebarOpen 
}) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-950 relative phase-enter">
      {/* Sequence Timeline (Left) */}
      <div className={`
        fixed inset-y-0 left-0 z-[100] w-72 transform transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) bg-zinc-950/80 backdrop-blur-xl
        lg:relative lg:translate-x-0 ${isNavOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        {leftSlot}
      </div>

      {/* Main Workspace (Center) */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#070708] relative border-x border-white/[0.03] shadow-inner">
        {children}
      </main>

      {/* Config Panel (Right) */}
      <div className={`
        fixed inset-y-0 right-0 z-[100] w-80 transform transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) bg-zinc-950/80 backdrop-blur-xl shadow-[-30px_0_60px_rgba(0,0,0,0.6)]
        lg:relative lg:translate-x-0 lg:shadow-none ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {rightSlot}
      </div>

      {/* Universal Overlay (Mobile Focus) */}
      {(isNavOpen || isSidebarOpen) && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[90] lg:hidden animate-in fade-in duration-500" 
          onClick={() => { /* Should ideally handle closing in parent via props */ }}
        />
      )}
    </div>
  );
};
