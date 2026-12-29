import { HelpCircle } from 'lucide-react';
import { startScreenButtonGuide } from './InteractivePageGuide';

interface Props {
  isSuperAdminConsole?: boolean;
  onGoToRoles?: () => void;
}

/**
 * Botón directo "? Guía" en la barra superior:
 * 1 clic inicia la guía interactiva de cada botón y formulario de la pantalla actual (sin chatbot ni menús complejos).
 */
export default function TopbarHelpMenu(_props: Props) {
  return (
    <button
      type="button"
      data-guide-ignore="true"
      onClick={() => startScreenButtonGuide()}
      title="Ver guía sencilla de los botones y campos de esta pantalla"
      className="px-2.5 py-1.5 liquid-glass-pill text-xs font-semibold flex items-center gap-1.5 text-amber-600 dark:text-amber-400 hover:brightness-110 transition cursor-pointer"
    >
      <HelpCircle size={15} />
      <span className="hidden sm:inline">Guía</span>
    </button>
  );
}
