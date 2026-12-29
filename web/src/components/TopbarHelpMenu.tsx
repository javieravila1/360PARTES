import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  HelpCircle,
  KeyRound,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { businessPath, extractModuleSlugFromPath, MODULE_SLUG_TITLES } from '../utils/routes';
import { dispatchStartOnboardingTour } from './OnboardingVillagerTour';
import { dispatchShowCurrentModuleWelcome, openCopilotWithPrompt } from './ModuleQuickGuide';

interface Props {
  isSuperAdminConsole?: boolean;
  onGoToRoles?: () => void;
}

export default function TopbarHelpMenu({ isSuperAdminConsole = false, onGoToRoles }: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const currentSlug = extractModuleSlugFromPath(location.pathname);
  const pageName = isSuperAdminConsole
    ? 'Panel SuperAdmin'
    : (currentSlug && MODULE_SLUG_TITLES[currentSlug]) || 'esta pantalla';

  const handleAskCopilot = () => {
    setOpen(false);
    openCopilotWithPrompt(
      `Soy nuevo usando la sección "${pageName}". Explícame en palabras muy simples y en 3 pasos cortos qué debo configurar o hacer primero aquí.`
    );
  };

  return (
    <div className="relative" ref={menuRef} data-tour="topbar-help">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Guía paso a paso y ayuda"
        className="px-2.5 py-1.5 liquid-glass-pill text-xs font-semibold flex items-center gap-1.5 text-amber-600 dark:text-amber-400 hover:brightness-110 transition cursor-pointer"
      >
        <HelpCircle size={15} />
        <span className="hidden sm:inline">Guía</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-2xl p-2 z-50 space-y-1">
          <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800">
            <p className="text-[11px] font-bold text-slate-900 dark:text-white">
              Centro de Ayuda 360
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Pantalla actual: {pageName}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              dispatchStartOnboardingTour();
            }}
            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-amber-500/10 flex items-start gap-2.5 transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Compass size={15} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Iniciar recorrido guiado
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Tarjetas interactivas paso a paso por el sistema
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              dispatchShowCurrentModuleWelcome();
            }}
            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-emerald-500/10 flex items-start gap-2.5 transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <HelpCircle size={15} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Ver guía de esta pantalla
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Muestra la tarjeta de bienvenida y los 3 pasos aquí
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleAskCopilot}
            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-500/10 flex items-start gap-2.5 transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles size={15} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Ayúdame con esta pantalla (IA)
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                El Copiloto IA te explica qué hacer en palabras simples
              </p>
            </div>
          </button>

          {!isSuperAdminConsole && currentBusiness && (!user?.is_employee || user?.is_superadmin) && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(businessPath(currentBusiness.id, 'configuracion'));
              }}
              className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-start gap-2.5 transition cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-slate-500/15 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                <Settings2 size={15} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Centro de Configuración
                </p>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  Tarjetas agrupadas y buscador de ajustes
                </p>
              </div>
            </button>
          )}

          {isSuperAdminConsole && onGoToRoles && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onGoToRoles();
              }}
              className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-start gap-2.5 transition cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 mt-0.5">
                <KeyRound size={15} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Ir a Roles y Permisos Globales
                </p>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  Crea perfiles de acceso y asígnalos a dueños
                </p>
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
