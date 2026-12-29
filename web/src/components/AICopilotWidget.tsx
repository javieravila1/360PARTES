import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, X, Trash2, Sparkles, Wrench, AlertCircle, CheckCircle2, Brain, EyeOff, GripVertical } from 'lucide-react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { extractModuleSlugFromPath, MODULE_SLUG_TITLES } from '../utils/routes';
import { useTranslation } from 'react-i18next';

type CopilotCorner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

const CORNER_STORAGE_KEY = 'copilot_corner_v1';
const HIDDEN_STORAGE_KEY = 'copilot_hidden_v1';

const loadSavedCorner = (): CopilotCorner => {
  try {
    const v = localStorage.getItem(CORNER_STORAGE_KEY);
    if (v === 'bottom-right' || v === 'bottom-left' || v === 'top-right' || v === 'top-left') {
      return v;
    }
  } catch {
    // ignore
  }
  return 'bottom-right';
};

const loadSavedHidden = (): boolean => {
  try {
    return localStorage.getItem(HIDDEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

interface ChatItem {
  role: 'user' | 'assistant';
  content: string;
  actions?: { tool: string; summary: string }[];
  needsApiKey?: boolean;
}

interface MemoryItem {
  id: string;
  category: string;
  fact: string;
}

const MascotAvatar = ({ size = 40, primary }: { size?: number; primary: string }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="32" y1="8" x2="32" y2="16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32" cy="7" r="4" fill="#F59E0B" />
    <rect x="11" y="16" width="42" height="32" rx="11" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
    <rect x="17" y="23" width="30" height="15" rx="6" fill="#0F172A" />
    <circle cx="25.5" cy="30.5" r="3.2" fill="#38BDF8" />
    <circle cx="38.5" cy="30.5" r="3.2" fill="#38BDF8" />
    <circle cx="26.5" cy="29.5" r="1" fill="#FFFFFF" />
    <circle cx="39.5" cy="29.5" r="1" fill="#FFFFFF" />
    <path d="M27 42.5C29 44.5 35 44.5 37 42.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="6" y="25" width="5" height="12" rx="2.5" fill="#F59E0B" />
    <rect x="53" y="25" width="5" height="12" rx="2.5" fill="#F59E0B" />
    <rect x="22" y="49" width="20" height="7" rx="3.5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

const DEFAULT_QUICK_PROMPTS = [
  'Diagnostica márgenes y crecimiento de los últimos 30 días',
  '¿Qué productos debo reponer esta semana según velocidad de venta?',
  'Detecta anomalías: márgenes negativos, agotados o picos de gastos',
  '¿Qué faltantes puedo cubrir trasladando stock desde otra sede?',
];

const CONTEXT_QUICK_PROMPTS: Record<string, string[]> = {
  inventario: [
    '¿Qué productos debo reponer para cubrir los próximos 14 días?',
    'Detecta inventario estancado sin ventas en 30 días',
    '¿Hay productos vendiéndose por debajo del costo o con margen crítico?',
    '¿Qué faltantes puedo cubrir trasladando stock desde otra sede?',
  ],
  analitica: [
    'Diagnostica márgenes y crecimiento vs. el periodo anterior',
    'Compara el rendimiento de todos mis negocios este mes',
    'Audita anomalías operativas, cartera vencida y picos de gastos',
    '¿Qué 3 decisiones me generarían más utilidad esta semana?',
  ],
  'punto-de-venta': [
    '¿Cuáles son los productos más vendidos y con riesgo de agotarse?',
    '¿Qué productos dejan mayor margen hoy en esta sede?',
    'Detecta productos con demanda reciente que ya están en stock 0',
    'Resume las ventas y ticket promedio de los últimos 7 días',
  ],
  cotizaciones: [
    'Compara el rendimiento y cierre comercial entre sedes',
    '¿Qué referencias de alta rotación tienen bajo stock para cotizar?',
    'Audita anomalías en precios y márgenes antes de cotizar',
    'Resume cartera pendiente por cobrar y gastos del mes',
  ],
};

export default function AICopilotWidget() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canUseCopilot = useAuthStore((s) => s.canUseCopilot);
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const activeModuleSlug = useMemo(
    () => extractModuleSlugFromPath(location.pathname) || '',
    [location.pathname]
  );
  const activePageLabel = useMemo(() => {
    if (activeModuleSlug && MODULE_SLUG_TITLES[activeModuleSlug]) {
      return MODULE_SLUG_TITLES[activeModuleSlug];
    }
    if (location.pathname.startsWith('/businesses')) return 'Selector de Sedes';
    if (location.pathname.startsWith('/superadmin')) return 'SuperAdmin';
    return 'Panel General';
  }, [activeModuleSlug, location.pathname]);

  const quickPrompts = useMemo(() => {
    if (activeModuleSlug.includes('inventario') || activeModuleSlug.includes('productos')) {
      return CONTEXT_QUICK_PROMPTS.inventario;
    }
    if (activeModuleSlug.includes('analitica') || activeModuleSlug.includes('reportes')) {
      return CONTEXT_QUICK_PROMPTS.analitica;
    }
    if (activeModuleSlug.includes('punto-de-venta') || activeModuleSlug.includes('ventas')) {
      return CONTEXT_QUICK_PROMPTS['punto-de-venta'];
    }
    if (activeModuleSlug.includes('cotizaciones')) {
      return CONTEXT_QUICK_PROMPTS.cotizaciones;
    }
    return DEFAULT_QUICK_PROMPTS;
  }, [activeModuleSlug]);

  const [open, setOpen] = useState(false);
  const [corner, setCorner] = useState<CopilotCorner>(loadSavedCorner);
  const [hidden, setHidden] = useState<boolean>(loadSavedHidden);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [hoverCorner, setHoverCorner] = useState<CopilotCorner | null>(null);
  const [showMemories, setShowMemories] = useState(false);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [providerLabel, setProviderLabel] = useState('IA');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState(user?.tenant_config?.ai_subscription);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      role: 'assistant',
      content:
        'Listo. Analizo tus márgenes reales, proyección de compras, anomalías y traslados entre sedes sobre tu base de datos en vivo. Pregúntame directo lo que necesites resolver.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    moved: boolean;
  } | null>(null);

  const persistCorner = (next: CopilotCorner) => {
    setCorner(next);
    try {
      localStorage.setItem(CORNER_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const persistHidden = (next: boolean) => {
    setHidden(next);
    if (next) setOpen(false);
    try {
      localStorage.setItem(HIDDEN_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const resolveNearestCorner = (centerX: number, centerY: number): CopilotCorner => {
    const isRight = centerX >= window.innerWidth / 2;
    const isBottom = centerY >= window.innerHeight / 2;
    if (isBottom && isRight) return 'bottom-right';
    if (isBottom && !isRight) return 'bottom-left';
    if (!isBottom && isRight) return 'top-right';
    return 'top-left';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-copilot-hide]')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (!st.moved && Math.hypot(dx, dy) > 6) {
      st.moved = true;
      setOpen(false);
    }
    if (st.moved) {
      const clampedX = Math.max(8, Math.min(window.innerWidth - st.width - 8, e.clientX - st.offsetX));
      const clampedY = Math.max(8, Math.min(window.innerHeight - st.height - 8, e.clientY - st.offsetY));
      setDragPos({ x: clampedX, y: clampedY });
      setHoverCorner(resolveNearestCorner(clampedX + st.width / 2, clampedY + st.height / 2));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragStateRef.current = null;

    if (st.moved) {
      const cx = e.clientX - st.offsetX + st.width / 2;
      const cy = e.clientY - st.offsetY + st.height / 2;
      persistCorner(resolveNearestCorner(cx, cy));
      setDragPos(null);
      setHoverCorner(null);
    } else {
      setOpen((v) => !v);
    }
  };

  useEffect(() => {
    setUsage(user?.tenant_config?.ai_subscription);
  }, [user]);

  const loadMemories = async () => {
    try {
      const { data } = await apiClient.get<MemoryItem[]>('/ai/memories');
      setMemories(data);
      setMemoriesCount(data.length);
    } catch {
      // silencioso
    }
  };

  useEffect(() => {
    if (open && canUseCopilot()) {
      loadMemories();
      apiClient
        .get('/ai/status')
        .then(({ data }) => {
          if (data?.provider_label) setProviderLabel(String(data.provider_label));
        })
        .catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessageRef = useRef<((textOverride?: string) => void) | null>(null);

  useEffect(() => {
    const onExternalPrompt = (e: Event) => {
      const prompt = (e as CustomEvent<{ prompt?: string }>)?.detail?.prompt?.trim();
      persistHidden(false);
      setOpen(true);
      if (prompt) {
        window.setTimeout(() => {
          sendMessageRef.current?.(prompt);
        }, 120);
      }
    };
    window.addEventListener('erp-open-copilot-with-prompt', onExternalPrompt);
    return () => window.removeEventListener('erp-open-copilot-with-prompt', onExternalPrompt);
  }, []);

  if (!isAuthenticated || !user || !canUseCopilot()) {
    return null;
  }

  const primaryColor = user.tenant_config?.branding?.primary_color || '#0F4C81';
  const canExecute = user.is_superadmin || hasPermission('ai_copilot', 'execute_actions');

  const handleDeleteMemory = async (id: string) => {
    try {
      await apiClient.delete(`/ai/memories/${id}`);
      setMemories((prev) => prev.filter((m) => m.id !== id));
      setMemoriesCount((c) => Math.max(0, c - 1));
    } catch {
      // ignorar
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setShowMemories(false);
    const nextMessages: ChatItem[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const payloadMessages = nextMessages
        .slice(-14)
        .map((m) => ({ role: m.role, content: m.content }));

      const { data } = await apiClient.post('/ai/chat', {
        messages: payloadMessages,
        business_id: currentBusiness?.id || null,
        current_route: location.pathname,
        current_page_label: activePageLabel,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || t('Operación completada.'),
          actions: data.actions_executed || [],
          needsApiKey: Boolean(data.needs_api_key),
        },
      ]);

      if (data.provider_label) setProviderLabel(String(data.provider_label));
      if (data.usage) setUsage(data.usage);
      if (typeof data.memories_count === 'number') setMemoriesCount(data.memories_count);

      const didMutate = (data.actions_executed || []).some(
        (a: any) =>
          ![
            'list_businesses',
            'compare_businesses_performance',
            'find_stock_transfer_opportunities',
            'analyze_inventory_health',
            'diagnose_profit_and_margins',
            'forecast_restock_needs',
            'detect_business_anomalies',
            'search_inventory',
            'get_low_stock_alerts',
            'get_sales_summary',
            'get_debts_and_expenses_summary',
            'search_contacts',
            'list_business_memories',
          ].includes(a.tool)
      );
      if (didMutate) {
        window.dispatchEvent(new Event('db_updated'));
      }
      if ((data.actions_executed || []).some((a: any) => a.tool === 'save_business_memory')) {
        loadMemories();
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.detail || t('No pude completar tu solicitud en este momento.');
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${errMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  sendMessageRef.current = sendMessage;

  const isRightSide = corner.endsWith('right');
  const isTopSide = corner.startsWith('top');

  // Si está oculto, mostrar una pestaña lateral diminuta que no estorba ningún botón
  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => persistHidden(false)}
        title={t('Mostrar Copiloto IA')}
        className={`fixed top-1/2 -translate-y-1/2 z-[65] flex items-center justify-center w-7 h-12 text-white shadow-lg transition-all hover:w-9 cursor-pointer ${
          isRightSide ? 'right-0 rounded-l-xl' : 'left-0 rounded-r-xl'
        }`}
        style={{
          backgroundColor: 'color-mix(in srgb, var(--erp-sidebar) 88%, transparent)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: `1px solid color-mix(in srgb, ${primaryColor} 50%, rgba(255,255,255,0.18))`,
          borderRightWidth: isRightSide ? 0 : 1,
          borderLeftWidth: isRightSide ? 1 : 0,
        }}
      >
        <Sparkles size={14} className="text-amber-300" />
      </button>
    );
  }

  const cornerPosClass =
    corner === 'bottom-right'
      ? 'bottom-5 right-5 items-end'
      : corner === 'bottom-left'
        ? 'bottom-5 left-5 items-start'
        : corner === 'top-right'
          ? 'top-20 right-5 items-end'
          : 'top-20 left-5 items-start';

  const chatPanel = open && !dragPos && (
        <div
          className={`${isTopSide ? 'mt-3' : 'mb-3'} w-[400px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-8rem)] flex flex-col overflow-hidden liquid-glass-popover`}
        >
          {/* Header */}
          <div
            className="px-4 py-3 text-white flex items-center justify-between shrink-0"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--erp-sidebar) 86%, transparent)',
              borderBottom: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0">
                <MascotAvatar size={36} primary={primaryColor} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm tracking-tight truncate">{t('Copiloto Operativo')}</span>
                  <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    {providerLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  {currentBusiness ? t('Sede: {{v0}}', { v0: currentBusiness.name }) : t('Análisis Multi-Sede')}
                  {canExecute ? t(' · Lectura + Acciones') : t(' · Solo consulta')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const next = !showMemories;
                  setShowMemories(next);
                  if (next) loadMemories();
                }}
                className={`px-2 py-1 rounded-md text-[11px] font-mono-num flex items-center gap-1 transition cursor-pointer ${
                  showMemories ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-white/10'
                }`}
                title={t('Memoria aprendida de tus negocios')}
              >
                <Brain size={13} /> {memoriesCount}
              </button>
              <button
                onClick={() =>
                  setMessages([
                    {
                      role: 'assistant',
                      content: 'Sesión reiniciada. Sigo recordando tus reglas de negocio. ¿Qué analizamos?',
                    },
                  ])
                }
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                title={t('Limpiar chat')}
              >
                <Trash2 size={15} />
              </button>
              <button
                onClick={() => persistHidden(true)}
                className="p-1.5 rounded-md text-slate-400 hover:text-amber-300 hover:bg-white/10 transition cursor-pointer"
                title={t('Ocultar botón flotante')}
              >
                <EyeOff size={15} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                title={t('Minimizar')}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {!user.is_superadmin && usage && (
            <div className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
              <span>{t('Plan IA: {{v0}}', { v0: usage.status?.toUpperCase() })}</span>
              <span>
                {usage.monthly_limit
                  ? t('{{v0}} / {{v1}} consultas', { v0: usage.used_this_month, v1: usage.monthly_limit })
                  : t('{{v0}} consultas (ilimitado)', { v0: usage.used_this_month })}
              </span>
            </div>
          )}

          {/* Panel de Memoria Aprendida */}
          {showMemories ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/80 dark:bg-slate-900/95">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('Memoria aprendida ({{v0}})', { v0: memories.length })}</h4>
                  <p className="text-[11px] text-slate-500">
                     {t('Reglas, márgenes y hábitos que el copiloto recuerda entre sesiones.')} </p>
                </div>
                <button
                  onClick={() => setShowMemories(false)}
                  className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                >
                   {t('Volver al chat')} </button>
              </div>
              {memories.length === 0 ? (
                <div className="p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 text-center">
                   {t('Aún no hay reglas guardadas. Dile al copiloto algo como:')} <br />
                  <em>{t('&ldquo;Recuerda que en Duramax buscamos mínimo 30% de margen.&rdquo;')}</em>
                </div>
              ) : (
                memories.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono-num uppercase text-amber-600 dark:text-amber-400">
                        {m.category}
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-200 mt-0.5 leading-snug">{m.fact}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteMemory(m.id)}
                      className="text-slate-400 hover:text-rose-500 p-1 shrink-0"
                      title={t('Olvidar')}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-900/90"
            >
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mb-1.5 flex flex-wrap gap-1 max-w-[92%]">
                      {m.actions.map((a, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 text-[10.5px] font-mono-num px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                        >
                          <Wrench size={10} />
                          {a.summary}
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                    }`}
                    style={{
                      backgroundColor: m.role === 'user' ? primaryColor : undefined,
                      borderRadius: 'var(--erp-radius)',
                    }}
                  >
                    {m.needsApiKey && (
                      <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-1">
                        <AlertCircle size={14} />  {t('API Key de Groq pendiente')} </div>
                    )}
                    {i18n.exists(m.content) ? t(m.content) : m.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-num px-1">
                  <Sparkles size={13} className="animate-spin text-amber-500" />
                   {t('Analizando sedes y ejecutando herramientas...')} </div>
              )}

              {messages.length <= 1 && !loading && (
                <div className="pt-1 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                     {t('Consultas estratégicas')} </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickPrompts.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(t(q))}
                        className="text-left text-xs px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
                      >
                        {t(q)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                canExecute
                  ? t('Analiza sedes, pide traslados o ejecuta un cambio...')
                  : t('Pregunta sobre tus negocios o inventario...')
              }
              className="flex-1 input-field text-sm py-2"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-primary px-3 py-2 shrink-0"
              title={t('Enviar')}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      );

  const floatingPill = (
    <div
      ref={buttonRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
      className={`group relative flex items-center gap-2 pl-2 pr-3.5 py-2 text-white shadow-xl touch-none select-none transition-transform ${
        dragPos
          ? 'scale-[1.05] cursor-grabbing ring-2 ring-sky-400/70'
          : 'hover:scale-[1.03] active:scale-[0.97] cursor-grab animate-copilot-float'
      }`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--erp-sidebar) 84%, transparent)',
        backdropFilter: 'blur(20px) saturate(165%)',
        WebkitBackdropFilter: 'blur(20px) saturate(165%)',
        border: `1px solid color-mix(in srgb, ${primaryColor} 55%, rgba(255,255,255,0.18))`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 12px 28px -10px rgba(0,0,0,0.45)',
        borderRadius: '999px',
      }}
      title={t('Clic para abrir · Arrastra a cualquier esquina')}
    >
      {/* Botón rápido para ocultar el botón flotante cuando estorbe */}
      <button
        type="button"
        data-copilot-hide="true"
        onClick={(e) => {
          e.stopPropagation();
          persistHidden(true);
        }}
        title={t('Ocultar Copiloto IA')}
        className={`absolute -top-2 ${
          isRightSide ? '-left-1.5' : '-right-1.5'
        } w-5 h-5 rounded-full bg-slate-900/95 hover:bg-rose-600 text-slate-300 hover:text-white border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shadow cursor-pointer`}
      >
        <X size={11} />
      </button>

      <GripVertical size={13} className="text-slate-400/70 group-hover:text-slate-200 shrink-0 -mr-1" />

      <div className="relative">
        <MascotAvatar size={38} primary={primaryColor} />
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-slate-900 flex items-center justify-center">
          <CheckCircle2 size={8} className="text-slate-900" />
        </span>
      </div>
      <div className="text-left hidden sm:block">
        <div className="text-xs font-semibold leading-tight tracking-tight">{t('Copiloto IA')}</div>
        <div className="text-[10px] font-mono-num text-amber-300 leading-tight">
          {dragPos ? t('Suelta en esquina') : open ? t('Minimizar') : t('Pregúntame')}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Guías visuales discretas de las 4 esquinas al arrastrar */}
      {dragPos && (
        <div className="fixed inset-0 z-[68] pointer-events-none">
          {(
            [
              ['top-left', 'top-20 left-5'],
              ['top-right', 'top-20 right-5'],
              ['bottom-left', 'bottom-5 left-5'],
              ['bottom-right', 'bottom-5 right-5'],
            ] as const
          ).map(([cKey, posCls]) => (
            <div
              key={cKey}
              className={`fixed ${posCls} w-36 h-12 rounded-full border-2 border-dashed transition-all ${
                hoverCorner === cKey
                  ? 'border-sky-400 bg-sky-500/20 scale-105'
                  : 'border-white/20 bg-slate-900/20'
              }`}
            />
          ))}
        </div>
      )}

      <div
        className={
          dragPos
            ? 'fixed z-[75] flex flex-col'
            : `fixed z-[70] flex flex-col ${cornerPosClass}`
        }
        style={dragPos ? { left: dragPos.x, top: dragPos.y } : undefined}
      >
        {isTopSide ? (
          <>
            {floatingPill}
            {chatPanel}
          </>
        ) : (
          <>
            {chatPanel}
            {floatingPill}
          </>
        )}
      </div>
    </>
  );
}
