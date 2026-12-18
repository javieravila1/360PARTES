import { useEffect, useRef, useState } from 'react';
import { Send, X, Trash2, Sparkles, Wrench, AlertCircle, CheckCircle2, Brain } from 'lucide-react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';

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

const QUICK_PROMPTS = [
  'Compara el rendimiento de todos mis negocios este mes',
  '¿Qué faltantes puedo cubrir trasladando stock desde otra sede?',
  'Detecta inventario estancado sin ventas en 30 días',
  'Recuerda que mi margen mínimo objetivo es 25%',
];

export default function AICopilotWidget() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canUseCopilot = useAuthStore((s) => s.canUseCopilot);
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const [open, setOpen] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState(user?.tenant_config?.ai_subscription);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      role: 'assistant',
      content:
        'Listo. Tengo visibilidad en vivo de tus negocios, inventario, ventas y créditos. Pídeme comparativas entre sedes, detección de traslados, ajustes o dime reglas de tu operación para recordarlas.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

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
    }
  }, [open]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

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
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || 'Operación completada.',
          actions: data.actions_executed || [],
          needsApiKey: Boolean(data.needs_api_key),
        },
      ]);

      if (data.usage) setUsage(data.usage);
      if (typeof data.memories_count === 'number') setMemoriesCount(data.memories_count);

      const didMutate = (data.actions_executed || []).some(
        (a: any) =>
          ![
            'list_businesses',
            'compare_businesses_performance',
            'find_stock_transfer_opportunities',
            'analyze_inventory_health',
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
      const errMsg = err?.response?.data?.detail || 'No pude completar tu solicitud en este momento.';
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${errMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-[400px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-7rem)] flex flex-col overflow-hidden liquid-glass-popover"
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
                  <span className="font-semibold text-sm tracking-tight truncate">Copiloto Operativo</span>
                  <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    GROQ
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  {currentBusiness ? `Sede: ${currentBusiness.name}` : 'Análisis Multi-Sede'}
                  {canExecute ? ' · Lectura + Acciones' : ' · Solo consulta'}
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
                className={`px-2 py-1 rounded-md text-[11px] font-mono-num flex items-center gap-1 transition ${
                  showMemories ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-white/10'
                }`}
                title="Memoria aprendida de tus negocios"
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
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition"
                title="Limpiar chat"
              >
                <Trash2 size={15} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition"
                title="Minimizar"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {!user.is_superadmin && usage && (
            <div className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
              <span>Plan IA: {usage.status?.toUpperCase()}</span>
              <span>
                {usage.monthly_limit
                  ? `${usage.used_this_month} / ${usage.monthly_limit} consultas`
                  : `${usage.used_this_month} consultas (ilimitado)`}
              </span>
            </div>
          )}

          {/* Panel de Memoria Aprendida */}
          {showMemories ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/80 dark:bg-slate-900/95">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Memoria aprendida ({memories.length})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Reglas, márgenes y hábitos que el copiloto recuerda entre sesiones.
                  </p>
                </div>
                <button
                  onClick={() => setShowMemories(false)}
                  className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Volver al chat
                </button>
              </div>
              {memories.length === 0 ? (
                <div className="p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 text-center">
                  Aún no hay reglas guardadas. Dile al copiloto algo como:
                  <br />
                  <em>&ldquo;Recuerda que en Duramax buscamos mínimo 30% de margen.&rdquo;</em>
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
                      title="Olvidar"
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
                        <AlertCircle size={14} /> API Key de Groq pendiente
                      </div>
                    )}
                    {m.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-num px-1">
                  <Sparkles size={13} className="animate-spin text-amber-500" />
                  Analizando sedes y ejecutando herramientas...
                </div>
              )}

              {messages.length <= 1 && !loading && (
                <div className="pt-1 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Consultas estratégicas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-left text-xs px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
                      >
                        {q}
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
                  ? 'Analiza sedes, pide traslados o ejecuta un cambio...'
                  : 'Pregunta sobre tus negocios o inventario...'
              }
              className="flex-1 input-field text-sm py-2"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-primary px-3 py-2 shrink-0"
              title="Enviar"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Botón flotante Liquid Glass del Copiloto IA */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-2.5 pl-2.5 pr-4 py-2 text-white shadow-2xl transition-all hover:scale-105 active:scale-95 animate-copilot-float cursor-pointer"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--erp-sidebar) 76%, transparent)',
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 55%, rgba(0,0,0,0.15) 100%)',
          backdropFilter: 'blur(22px) saturate(190%)',
          WebkitBackdropFilter: 'blur(22px) saturate(190%)',
          border: `1.5px solid color-mix(in srgb, ${primaryColor} 65%, rgba(255,255,255,0.35))`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.34), 0 16px 36px -10px color-mix(in srgb, ${primaryColor} 50%, rgba(0,0,0,0.55))`,
          borderRadius: '999px',
        }}
        title="Abrir Copiloto Operativo IA"
      >
        <div className="relative">
          <MascotAvatar size={40} primary={primaryColor} />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-slate-900 flex items-center justify-center">
            <CheckCircle2 size={8} className="text-slate-900" />
          </span>
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-xs font-semibold leading-tight tracking-tight">Copiloto IA</div>
          <div className="text-[10px] font-mono-num text-amber-300 leading-tight">
            {open ? 'Ocultar' : 'Pregúntame'}
          </div>
        </div>
      </button>
    </div>
  );
}
