import { useEffect, useRef, useState } from 'react';
import { Send, X, Trash2, Sparkles, Wrench, AlertCircle, CheckCircle2 } from 'lucide-react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';

interface ChatItem {
  role: 'user' | 'assistant';
  content: string;
  actions?: { tool: string; summary: string }[];
  needsApiKey?: boolean;
}

const MascotAvatar = ({ size = 40, primary }: { size?: number; primary: string }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Antena */}
    <line x1="32" y1="8" x2="32" y2="16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32" cy="7" r="4" fill="#F59E0B" />
    {/* Cabeza tipo copiloto técnico */}
    <rect x="11" y="16" width="42" height="32" rx="11" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
    {/* Visor oscuro */}
    <rect x="17" y="23" width="30" height="15" rx="6" fill="#0F172A" />
    {/* Ojos luminosos */}
    <circle cx="25.5" cy="30.5" r="3.2" fill="#38BDF8" />
    <circle cx="38.5" cy="30.5" r="3.2" fill="#38BDF8" />
    <circle cx="26.5" cy="29.5" r="1" fill="#FFFFFF" />
    <circle cx="39.5" cy="29.5" r="1" fill="#FFFFFF" />
    {/* Sonrisa LED */}
    <path d="M27 42.5C29 44.5 35 44.5 37 42.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    {/* Orejas/auriculares */}
    <rect x="6" y="25" width="5" height="12" rx="2.5" fill="#F59E0B" />
    <rect x="53" y="25" width="5" height="12" rx="2.5" fill="#F59E0B" />
    {/* Base cuello */}
    <rect x="22" y="49" width="20" height="7" rx="3.5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

const QUICK_PROMPTS = [
  '¿Qué productos tienen stock bajo?',
  'Resumen de ventas de los últimos 7 días',
  'Muéstrame deudas pendientes y gastos del mes',
  'Lista mis negocios y cuánto inventario tienen',
];

export default function AICopilotWidget() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canUseCopilot = useAuthStore((s) => s.canUseCopilot);
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState(user?.tenant_config?.ai_subscription);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      role: 'assistant',
      content:
        'Hola, soy tu Copiloto IA. Puedo consultar stock, ventas, créditos y ejecutar cambios según tus permisos. ¿En qué te ayudo hoy?',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUsage(user?.tenant_config?.ai_subscription);
  }, [user]);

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

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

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
          content: data.reply || 'Listo.',
          actions: data.actions_executed || [],
          needsApiKey: Boolean(data.needs_api_key),
        },
      ]);

      if (data.usage) {
        setUsage(data.usage);
      }

      if (data.actions_executed?.some((a: any) => !['list_businesses', 'search_inventory', 'get_low_stock_alerts', 'get_sales_summary', 'get_debts_and_expenses_summary', 'search_contacts'].includes(a.tool))) {
        window.dispatchEvent(new Event('db_updated'));
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.detail || 'No pude completar tu solicitud en este momento.';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${errMsg}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-[380px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-7rem)] flex flex-col overflow-hidden shadow-2xl"
          style={{
            backgroundColor: 'var(--erp-surface)',
            border: '1px solid var(--erp-border-light)',
            borderRadius: 'var(--erp-radius-lg)',
          }}
        >
          {/* Header */}
          <div
            className="px-4 py-3 text-white flex items-center justify-between shrink-0"
            style={{ backgroundColor: 'var(--erp-sidebar)' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0">
                <MascotAvatar size={36} primary={primaryColor} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm tracking-tight truncate">Copiloto IA</span>
                  <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    GROQ
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  {currentBusiness ? `Contexto: ${currentBusiness.name}` : 'Vista global multi-negocio'}
                  {canExecute ? ' · Lectura + Acciones' : ' · Solo consulta'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() =>
                  setMessages([
                    {
                      role: 'assistant',
                      content: 'Conversación reiniciada. ¿Qué deseas consultar o gestionar?',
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

          {/* Barra de suscripción/consumo */}
          {!user.is_superadmin && usage && (
            <div className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
              <span>Suscripción: {usage.status?.toUpperCase()}</span>
              <span>
                {usage.monthly_limit
                  ? `${usage.used_this_month} / ${usage.monthly_limit} consultas`
                  : `${usage.used_this_month} consultas (ilimitado)`}
              </span>
            </div>
          )}

          {/* Historial de mensajes */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-900/90"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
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
                Analizando sistema y ejecutando herramientas...
              </div>
            )}

            {messages.length <= 1 && !loading && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Sugerencias rápidas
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
              placeholder={canExecute ? 'Consulta o pide una acción (ej. suma 5 al stock)...' : 'Pregunta sobre tu inventario o ventas...'}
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

      {/* Botón flotante del muñequito */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-2.5 pl-2.5 pr-4 py-2 text-white shadow-xl transition-all hover:scale-105 active:scale-95 animate-copilot-float"
        style={{
          backgroundColor: 'var(--erp-sidebar)',
          border: `2px solid ${primaryColor}`,
          borderRadius: '999px',
        }}
        title="Abrir Copiloto IA (Groq)"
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
