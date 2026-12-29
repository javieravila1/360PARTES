import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export type TourMode = 'owner' | 'employee' | 'superadmin';

export interface TourStepDef {
  id: string;
  targetSelector?: string; // e.g. '[data-tour="sidebar-nav"]'
  badge: string;
  title: string;
  message: string;
  tip?: string;
  mood?: 'welcome' | 'point' | 'celebrate';
}

const TOUR_STORAGE_PREFIX = '360partes_villager_tour_v1_';

export function dispatchStartOnboardingTour() {
  window.dispatchEvent(new CustomEvent('erp-start-onboarding-tour'));
}

/**
 * Personaje guía amigable estilo tarjeta de bienvenida tipo Clash of Clans,
 * diseñado con acabado moderno para 360PARTES.
 */
export function GuideCharacterAvatar({
  mood = 'welcome',
  size = 76,
}: {
  mood?: 'welcome' | 'point' | 'celebrate';
  size?: number;
}) {
  return (
    <div
      className="relative shrink-0 select-none"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Halo dorado/azul suave */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-400/30 via-sky-500/25 to-indigo-600/30 blur-md animate-pulse" />
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative drop-shadow-md"
      >
        {/* Escudo / Medallón de fondo */}
        <rect
          x="6"
          y="6"
          width="84"
          height="84"
          rx="22"
          fill="url(#guideBg)"
          stroke="url(#guideBorder)"
          strokeWidth="3"
        />
        {/* Cuerpo / Chaleco azul corporativo */}
        <path
          d="M24 82C24 66 34 58 48 58C62 58 72 66 72 82"
          fill="#1D4ED8"
        />
        <path
          d="M37 60L48 73L59 60"
          fill="#F8FAFC"
        />
        {/* Insignia dorada 360 en el pecho */}
        <circle cx="48" cy="74" r="5" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5" />
        {/* Cuello */}
        <rect x="42" y="50" width="12" height="10" rx="5" fill="#FDBA74" />
        {/* Cabeza */}
        <circle cx="48" cy="38" r="17" fill="#FED7AA" />
        {/* Cabello estilizado */}
        <path
          d="M31 36C31 24 39 18 49 18C59 18 65 25 65 35C62 29 56 26 48 26C40 26 35 29 31 36Z"
          fill="#1E293B"
        />
        {/* Visera / Diadema guía */}
        <path
          d="M30 33C30 23 38 17 48 17C58 17 66 23 66 33"
          stroke="#38BDF8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <rect x="27" y="32" width="5" height="10" rx="2.5" fill="#0EA5E9" />
        <rect x="64" y="32" width="5" height="10" rx="2.5" fill="#0EA5E9" />
        {/* Micrófono de asesor */}
        <path
          d="M66 40C66 45 61 47 55 47"
          stroke="#0EA5E9"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="54" cy="47" r="2" fill="#F59E0B" />
        {/* Ojos expresivos */}
        <circle cx="42" cy="38" r="2.4" fill="#0F172A" />
        <circle cx="54" cy="38" r="2.4" fill="#0F172A" />
        <circle cx="42.8" cy="37.2" r="0.8" fill="#FFFFFF" />
        <circle cx="54.8" cy="37.2" r="0.8" fill="#FFFFFF" />
        {/* Mejillas cálidas */}
        <circle cx="37" cy="42" r="2.5" fill="#FB7185" fillOpacity="0.35" />
        <circle cx="59" cy="42" r="2.5" fill="#FB7185" fillOpacity="0.35" />
        {/* Sonrisa según estado */}
        {mood === 'celebrate' ? (
          <path
            d="M42 44C44.5 48.5 51.5 48.5 54 44Z"
            fill="#DC2626"
            stroke="#991B1B"
            strokeWidth="1.2"
          />
        ) : (
          <path
            d="M43 44.5C45.5 47.5 50.5 47.5 53 44.5"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
        {/* Destello de estrella en esquina */}
        {mood === 'celebrate' ? (
          <path
            d="M78 14L80 19L85 21L80 23L78 28L76 23L71 21L76 19L78 14Z"
            fill="#FBBF24"
          />
        ) : (
          <circle cx="77" cy="20" r="3.5" fill="#FBBF24" />
        )}
        <defs>
          <linearGradient id="guideBg" x1="6" y1="6" x2="90" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0F172A" />
            <stop offset="1" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id="guideBorder" x1="6" y1="6" x2="90" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="0.5" stopColor="#38BDF8" />
            <stop offset="1" stopColor="#818CF8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function buildStepsForMode(mode: TourMode, firstName: string): TourStepDef[] {
  const hi = firstName ? `¡Hola, ${firstName}!` : '¡Hola!';
  if (mode === 'superadmin') {
    return [
      {
        id: 'sa-welcome',
        badge: 'Bienvenido a 360PARTES',
        title: `${hi} Bienvenido a tu Torre de Control`,
        message:
          'Soy tu Guía 360. En 4 tarjetas rápidas te muestro cómo gestionar dueños, crear roles globales y controlar toda tu plataforma sin perderte.',
        tip: 'Puedes repetir este recorrido cuando quieras desde el botón "? Guía" arriba.',
        mood: 'welcome',
      },
      {
        id: 'sa-sidebar',
        targetSelector: '[data-tour="sa-sidebar"]',
        badge: 'Navegación Global',
        title: 'Todo organizado por secciones',
        message:
          'A la izquierda tienes Plataforma SaaS (Dueños, Sedes, Planes), Seguridad y Acceso (Roles, Sesiones, Auditoría), Fintech y Sistema.',
        tip: 'Puedes arrastrar el borde derecho del menú para ajustarlo al tamaño que prefieras.',
        mood: 'point',
      },
      {
        id: 'sa-help',
        targetSelector: '[data-tour="topbar-help"]',
        badge: 'Ayuda Instantánea',
        title: '¿Dudas en un módulo? Usa tu Guía o la IA',
        message:
          'Desde aquí arriba puedes relanzar este tour o pedirle al Copiloto IA que te explique qué configurar en la pantalla actual.',
        tip: 'Cada módulo complejo también incluye su propia guía desplegable en 3 pasos.',
        mood: 'celebrate',
      },
    ];
  }

  if (mode === 'employee') {
    return [
      {
        id: 'emp-welcome',
        badge: 'Bienvenido al Equipo',
        title: `${hi} Listo para operar en 360PARTES`,
        message:
          'Soy tu Guía 360. Te mostraré en menos de 30 segundos dónde están tus herramientas del día a día para vender y consultar inventario sin enredos.',
        tip: 'Solo ves los módulos habilitados para tu rol, así todo es más limpio y rápido.',
        mood: 'welcome',
      },
      {
        id: 'emp-sidebar',
        targetSelector: '[data-tour="sidebar-nav"]',
        badge: 'Tu Menú Diario',
        title: 'Tus módulos a un solo clic',
        message:
          'Desde este menú entras al Punto de Venta, Inventario, Clientes o Disponibilidad Global. Todo queda guardado automáticamente.',
        mood: 'point',
      },
      {
        id: 'emp-biz',
        targetSelector: '[data-tour="business-switcher"]',
        badge: 'Sede Activa',
        title: 'Verifica siempre tu sede activa aquí',
        message:
          'Este selector te indica en qué tienda o bodega estás facturando. Si tienes acceso a varias sedes, cambias aquí en 1 clic.',
        mood: 'point',
      },
      {
        id: 'emp-help',
        targetSelector: '[data-tour="topbar-help"]',
        badge: '¡Todo listo!',
        title: 'Siempre tienes ayuda a la mano',
        message:
          'Si tienes dudas en cualquier pantalla, toca "? Guía" aquí arriba para ver explicaciones simples o preguntar al asistente.',
        mood: 'celebrate',
      },
    ];
  }

  // Owner (default)
  return [
    {
      id: 'owner-welcome',
      badge: 'Bienvenido a tu Negocio',
      title: `${hi} ¡Arranquemos tu negocio en minutos!`,
      message:
        'Soy tu Guía 360. No necesitas saber de sistemas ni de software: te voy a señalar exactamente dónde está cada cosa para que empieces a vender hoy mismo.',
      tip: 'Este recorrido dura menos de 1 minuto y puedes cerrarlo o repetirlo cuando quieras.',
      mood: 'welcome',
    },
    {
      id: 'owner-sidebar',
      targetSelector: '[data-tour="sidebar-nav"]',
      badge: '1. Tu Menú Principal',
      title: 'Ventas, Inventario y Administración',
      message:
        'Aquí está todo ordenado de lo que más usas (Inicio, Punto de Venta, Productos) hasta los módulos opcionales. No tienes que usar todo el primer día.',
      tip: 'Si quieres más espacio en pantalla, pulsa el botón ☰ o arrastra el borde del menú.',
      mood: 'point',
    },
    {
      id: 'owner-biz',
      targetSelector: '[data-tour="business-switcher"]',
      badge: '2. Tus Sedes / Sucursales',
      title: 'Cambia de tienda o bodega en 1 clic',
      message:
        'Aquí ves en qué sede estás trabajando ahora. Si abres nuevas sucursales, cambias entre ellas al instante desde este botón.',
      mood: 'point',
    },
    {
      id: 'owner-checklist',
      targetSelector: '[data-tour="home-checklist"]',
      badge: '3. Tu Ruta de Primeros Pasos',
      title: 'Sigue estos 5 pasos y queda listo',
      message:
        'En tu pantalla de Inicio tienes una lista automática con lo básico: logo, primeros productos, diseño del ticket, primera venta y equipo.',
      tip: 'A medida que los completas, se marcan en verde automáticamente.',
      mood: 'point',
    },
    {
      id: 'owner-config',
      targetSelector: '[data-tour="config-nav"]',
      badge: '4. Configuración Sin Enredos',
      title: 'Ajustes en lenguaje claro y con buscador',
      message:
        'Cuando quieras cambiar tu logo, poner IVA, crear roles para empleados o descargar un respaldo, entra a Configuración o Roles y Permisos.',
      tip: 'Puedes escribir lo que buscas en palabras normales, como "cambiar logo" o "poner IVA".',
      mood: 'point',
    },
    {
      id: 'owner-help',
      targetSelector: '[data-tour="topbar-help"]',
      badge: '5. ¡Listo para Vender!',
      title: 'Tu botón de Guía y Copiloto IA siempre contigo',
      message:
        'Si alguna pantalla nueva te genera dudas, pulsa "? Guía" aquí arriba: puedes repetir este tour o pedirle al Copiloto IA que te explique paso a paso.',
      tip: '¡Éxitos con tu negocio! Ya tienes el control total.',
      mood: 'celebrate',
    },
  ];
}

interface Props {
  mode: TourMode;
}

export default function OnboardingVillagerTour({ mode }: Props) {
  const user = useAuthStore((s) => s.user);
  const storageKey = user?.id ? `${TOUR_STORAGE_PREFIX}${user.id}_${mode}` : null;

  const steps = useMemo(
    () => buildStepsForMode(mode, (user?.first_name || '').trim()),
    [mode, user?.first_name]
  );

  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  // Auto-open ONLY the very first time for this user + mode
  useEffect(() => {
    if (!storageKey) return;
    try {
      const done = localStorage.getItem(storageKey);
      if (!done) {
        const timer = window.setTimeout(() => {
          setStepIndex(0);
          setOpen(true);
        }, 700);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  // Listen for manual replay from Topbar "? Guía"
  useEffect(() => {
    const onStart = () => {
      setStepIndex(0);
      setOpen(true);
    };
    window.addEventListener('erp-start-onboarding-tour', onStart);
    return () => window.removeEventListener('erp-start-onboarding-tour', onStart);
  }, []);

  const currentStep = steps[stepIndex] || steps[0];

  const updateTargetRect = useCallback(() => {
    if (!open || !currentStep?.targetSelector) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(currentStep.targetSelector) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setTargetRect(null);
      return;
    }
    setTargetRect(rect);
  }, [open, currentStep]);

  useEffect(() => {
    if (!open) return;
    if (currentStep?.targetSelector) {
      const el = document.querySelector(currentStep.targetSelector) as HTMLElement | null;
      if (el) {
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        } catch {
          // ignore
        }
      }
    }
    updateTargetRect();
    const t1 = window.setTimeout(updateTargetRect, 220);
    window.addEventListener('resize', updateTargetRect);
    window.addEventListener('scroll', updateTargetRect, true);
    return () => {
      window.clearTimeout(t1);
      window.removeEventListener('resize', updateTargetRect);
      window.removeEventListener('scroll', updateTargetRect, true);
    };
  }, [open, stepIndex, currentStep, updateTargetRect]);

  const finishTour = useCallback(() => {
    setOpen(false);
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, '1');
      } catch {
        // ignore
      }
    }
  }, [storageKey]);

  // Escape key closes cleanly
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishTour();
      if (e.key === 'ArrowRight') {
        if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
        else finishTour();
      }
      if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stepIndex, steps.length, finishTour]);

  if (!open || !currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  // Compute smart dialogue card position near spotlight (or centered if no target)
  const cardWidth = Math.min(460, typeof window !== 'undefined' ? window.innerWidth - 28 : 460);
  let cardStyle: React.CSSProperties = {
    position: 'fixed',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width: cardWidth,
  };

  if (targetRect && typeof window !== 'undefined') {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 16;
    const estHeight = 255;

    // Prefer right of sidebar if target is on the left edge
    if (targetRect.left < vw * 0.25 && targetRect.right + cardWidth + pad * 2 < vw) {
      const top = Math.max(pad, Math.min(vh - estHeight - pad, targetRect.top + 12));
      cardStyle = {
        position: 'fixed',
        left: targetRect.right + 18,
        top,
        width: cardWidth,
      };
    } else if (targetRect.bottom + estHeight + pad < vh) {
      const left = Math.max(pad, Math.min(vw - cardWidth - pad, targetRect.left + targetRect.width / 2 - cardWidth / 2));
      cardStyle = {
        position: 'fixed',
        left,
        top: targetRect.bottom + 16,
        width: cardWidth,
      };
    } else if (targetRect.top - estHeight - pad > 0) {
      const left = Math.max(pad, Math.min(vw - cardWidth - pad, targetRect.left + targetRect.width / 2 - cardWidth / 2));
      cardStyle = {
        position: 'fixed',
        left,
        top: targetRect.top - estHeight - 16,
        width: cardWidth,
      };
    }
  }

  return (
    <div className="fixed inset-0 z-[90] pointer-events-auto" role="dialog" aria-modal="true">
      {/* Backdrop: dark veil (when spotlight exists, use box-shadow cutout on spotlight; else full veil) */}
      {!targetRect && (
        <div
          className="fixed inset-0 bg-slate-950/65 backdrop-blur-[2px] transition-opacity duration-300"
          onClick={finishTour}
        />
      )}

      {/* Spotlight Cutout Ring around the highlighted UI element */}
      {targetRect && (
        <>
          <div
            className="fixed inset-0"
            onClick={finishTour}
          />
          <div
            className="fixed rounded-2xl pointer-events-none transition-all duration-300 ease-out"
            style={{
              left: Math.max(4, targetRect.left - 6),
              top: Math.max(4, targetRect.top - 6),
              width: targetRect.width + 12,
              height: targetRect.height + 12,
              boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.68), 0 0 28px rgba(251, 191, 36, 0.55)',
              border: '2.5px solid #FBBF24',
            }}
          >
            <div className="absolute -inset-1.5 rounded-2xl border-2 border-sky-400/70 animate-ping opacity-35" />
          </div>
        </>
      )}

      {/* Clash-of-Clans Style Character Dialogue Card */}
      <div
        style={cardStyle}
        className="z-[95] rounded-2xl border-2 border-amber-400/70 dark:border-amber-400/60 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-950/50 overflow-hidden transition-all duration-300"
      >
        {/* Top Accent Banner */}
        <div className="px-4 py-2.5 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              <Compass size={11} />
              {currentStep.badge}
            </span>
            <span className="text-[11px] text-slate-300 font-medium">
              Paso {stepIndex + 1} de {steps.length}
            </span>
          </div>
          <button
            type="button"
            onClick={finishTour}
            title="Omitir guía"
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {/* Character + Speech Content */}
        <div className="p-4 sm:p-5 flex items-start gap-4">
          <GuideCharacterAvatar mood={currentStep.mood || 'welcome'} size={74} />
          <div className="min-w-0 flex-1 space-y-2">
            <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
              {currentStep.title}
            </h3>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              {currentStep.message}
            </p>
            {currentStep.tip && (
              <div className="flex items-start gap-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 px-2.5 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                <Sparkles size={13} className="shrink-0 mt-0.5 text-amber-500" />
                <span>{currentStep.tip}</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Dots + Navigation Footer */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Ir al paso ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIndex
                    ? 'w-6 bg-amber-500'
                    : idx < stepIndex
                    ? 'w-2 bg-emerald-500'
                    : 'w-2 bg-slate-300 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft size={13} /> Anterior
              </button>
            ) : (
              <button
                type="button"
                onClick={finishTour}
                className="px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                Omitir
              </button>
            )}

            <button
              type="button"
              onClick={() => (isLast ? finishTour() : setStepIndex((i) => i + 1))}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              {isLast ? (
                <>
                  <CheckCircle2 size={14} /> ¡Entendido!
                </>
              ) : (
                <>
                  Siguiente <ArrowRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
