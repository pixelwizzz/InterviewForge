import { useEffect } from 'react';
import { IconX } from '@tabler/icons-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Drawer({ isOpen, onClose, title, children }: DrawerProps) {
  // Bind Escape key to close the drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-text">
      {/* Backdrop: Stark dark tint overlay without backdrop blur (anti-glassmorphism) */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Body: 420px, slide from right, dark slate shell container */}
      <div className="relative w-full max-w-[420px] h-full bg-[#161A24] border-l border-[#2A303F] shadow-2xl flex flex-col z-10 transition-transform duration-200 ease-out transform translate-x-0 select-text animate-slide-in">
        {/* Drawer Header */}
        <div className="h-16 px-6 border-b border-[#2A303F] flex items-center justify-between bg-[#0F1117]">
          <h2 className="font-serif text-lg text-textOnDark font-medium tracking-tight">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-textMuted hover:text-textOnDark hover:bg-[#2A303F]/50 transition-colors rounded-[2px]"
            aria-label="Close drawer"
          >
            <IconX size={18} />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 text-textOnDark">
          {children}
        </div>
      </div>
    </div>
  );
}
