import { HelpCircle } from 'lucide-react';
import { useI18nStore } from '../i18n/translations';
import { startScreenButtonGuide } from './InteractivePageGuide';

interface Props {
  isSuperAdminConsole?: boolean;
  onGoToRoles?: () => void;
}

/**
 * Botón directo "? Guía" / "? Guide" en la barra superior:
 * 1 clic inicia la guía interactiva de cada botón y formulario de la pantalla actual en el idioma activo.
 */
export default function TopbarHelpMenu(_props: Props) {
  const lang = useI18nStore((s) => s.lang);
  const isEn = lang === 'en';

  return (
    <button
      type="button"
      data-guide-ignore="true"
      onClick={() => startScreenButtonGuide()}
      title={
        isEn
          ? 'Show quick guide for every button and form field on this screen'
          : 'Ver guía sencilla de los botones y campos de esta pantalla'
      }
      className="px-2.5 py-1.5 liquid-glass-pill text-xs font-semibold flex items-center gap-1.5 text-amber-600 dark:text-amber-400 hover:brightness-110 transition cursor-pointer"
    >
      <HelpCircle size={15} />
      <span className="hidden sm:inline">{isEn ? 'Guide' : 'Guía'}</span>
    </button>
  );
}
