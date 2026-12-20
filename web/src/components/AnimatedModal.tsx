import { useEffect, useState } from 'react';

interface AnimatedModalProps {
  open: boolean;
  onClose?: () => void;
  closeOnBackdrop?: boolean;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Modal centrado con animación fluida de entrada (spring) y salida suave antes de desmontar.
 */
export function AnimatedModal({
  open,
  onClose,
  closeOnBackdrop = true,
  maxWidthClass = 'max-w-lg',
  children,
}: AnimatedModalProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (mounted) {
      setClosing(true);
      const timer = setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, 195);
      return () => clearTimeout(timer);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!open || !closeOnBackdrop || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeOnBackdrop, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md ${
        closing ? 'animate-fade-out pointer-events-none' : 'animate-fade-in'
      }`}
      onClick={() => closeOnBackdrop && onClose?.()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} ${closing ? 'animate-modal-out' : 'animate-modal-in'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export default AnimatedModal;
