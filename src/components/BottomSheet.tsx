import React, { useEffect } from 'react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function BottomSheet({ open, onClose, children, maxWidthClass = 'max-w-[460px]' }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} mx-2 mb-2 rounded-[28px] bg-[#16151b]/98 border border-white/[0.09] shadow-[0_-12px_50px_rgba(0,0,0,0.75)] px-4 pt-2.5 pb-5 max-h-[88dvh] overflow-y-auto no-scrollbar animate-sheet-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-9 h-1 rounded-full bg-white/20 mx-auto mb-3.5" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
