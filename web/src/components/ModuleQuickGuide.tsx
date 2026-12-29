import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { GuideCharacterAvatar } from './OnboardingVillagerTour';

export function openCopilotWithPrompt(prompt: string) {
  window.dispatchEvent(
    new CustomEvent('erp-open-copilot-with-prompt', {
      detail: { prompt },
    })
  );
}

export function dispatchShowCurrentModuleWelcome() {
  window.dispatchEvent(new CustomEvent('erp-show-module-welcome'));
}

export interface QuickGuideStep {
  title: string;
  detail: string;
}

interface ModuleQuickGuideProps {
  moduleKey: string;
  title: string;
  subtitle: string;
  steps: QuickGuideStep[];
  firstVisitTitle?: string;
  firstVisitMessage?: string;
  aiPrompt?: string;
  recommendedAction?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * Guía contextual reutilizable en lenguaje humano:
 * 1. Primera vez que el usuario entra a un módulo complejo: muestra una tarjeta tipo "aldea nueva"
 *    con el personaje Guía 360 explicando en 2 líneas para qué sirve y cómo empezar.
 * 2. Siempre disponible: banner compacto desplegable "¿Cómo funciona esto en 3 pasos?"
 *    + botón directo "Ayúdame con Copiloto IA".
 */
export default function ModuleQuickGuide({
  moduleKey,
  title,
  subtitle,
  steps,
  firstVisitTitle,
  firstVisitMessage,
  aiPrompt,
  recommendedAction,
}: ModuleQuickGuideProps) {
  const user = useAuthStore((s) => s.user);
  const seenKey = `360partes_mod_intro_v1_${user?.id || 'anon'}_${moduleKey}`;

  const [showFirstVisitCard, setShowFirstVisitCard] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!firstVisitMessage) return;
    try {
      const seen = localStorage.getItem(seenKey);
      if (!seen) {
        setShowFirstVisitCard(true);
      }
    } catch {
      // ignore
    }
  }, [seenKey, firstVisitMessage]);

  useEffect(() => {
    const onShowWelcome = () => {
      if (firstVisitMessage) setShowFirstVisitCard(true);
      setExpanded(true);
    };
    window.addEventListener('erp-show-module-welcome', onShowWelcome);
    return () => window.removeEventListener('erp-show-module-welcome', onShowWelcome);
  }, [firstVisitMessage]);

  const dismissFirstVisit = () => {
    setShowFirstVisitCard(false);
    try {
      localStorage.setItem(seenKey, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-3">
      {/* Tarjeta de primera visita estilo Clash of Clans */}
      {showFirstVisitCard && firstVisitMessage && (
        <div className="rounded-2xl border-2 border-amber-400/60 bg-gradient-to-r from-amber-50/90 via-white to-sky-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60 p-4 shadow-md flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <GuideCharacterAvatar mood="welcome" size={64} />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                Guía de primera visita
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {firstVisitTitle || title}
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {firstVisitMessage}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {aiPrompt && (
              <button
                type="button"
                onClick={() => {
                  dismissFirstVisit();
                  openCopilotWithPrompt(aiPrompt);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles size={13} /> Explicar con IA
              </button>
            )}
            <button
              type="button"
              onClick={dismissFirstVisit}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <CheckCircle2 size={14} /> ¡Entendido!
            </button>
            <button
              type="button"
              onClick={dismissFirstVisit}
              aria-label="Cerrar aviso"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Banner colapsable "¿Cómo funciona esto en 3 pasos?" */}
      <div className="rounded-xl border border-sky-500/25 bg-sky-500/[0.05] dark:bg-sky-500/[0.07] overflow-hidden">
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <HelpCircle size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                {title}
                {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {recommendedAction && (
              <button
                type="button"
                onClick={recommendedAction.onClick}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 flex items-center gap-1 cursor-pointer"
              >
                <Wand2 size={12} /> {recommendedAction.label}
              </button>
            )}
            {aiPrompt && (
              <button
                type="button"
                onClick={() => openCopilotWithPrompt(aiPrompt)}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/25 flex items-center gap-1 cursor-pointer"
              >
                <Sparkles size={12} /> Ayúdame con IA
              </button>
            )}
          </div>
        </div>

        {expanded && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-sky-500/15 grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {steps.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {st.title}
                  </p>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed pl-7">
                  {st.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
