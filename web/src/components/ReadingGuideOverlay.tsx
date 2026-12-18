import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';

/**
 * Línea guía horizontal discreta que sigue el cursor para facilitar
 * la auditoría visual de tablas, inventarios y registros largos.
 */
export default function ReadingGuideOverlay() {
  const userId = useAuthStore((s) => s.user?.id || 'anonymous');
  const enabled = useThemeStore((s) => Boolean(s.userPrefsById[userId]?.reading_guide));
  const [y, setY] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const handleMove = (e: MouseEvent) => {
      setY(e.clientY);
    };
    const handleLeave = () => {
      setY(null);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled]);

  if (!enabled || y === null) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 right-0 pointer-events-none z-[90]"
      style={{
        top: `${y}px`,
        transform: 'translateY(-50%)',
      }}
    >
      <div
        className="w-full h-[2px] opacity-80"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--brand-primary) 12%, var(--brand-primary) 88%, transparent 100%)',
          boxShadow: '0 0 12px color-mix(in srgb, var(--brand-primary) 55%, transparent)',
        }}
      />
    </div>
  );
}
