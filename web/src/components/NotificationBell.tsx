import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck, ExternalLink, AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useTranslation } from 'react-i18next';

interface NotificationItem {
  id: string;
  category: string;
  severity: 'info' | 'success' | 'warning' | 'error' | string;
  title: string;
  message: string;
  link_url?: string | null;
  is_read: boolean;
  created_at?: string | null;
}

export default function NotificationBell() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const loadNotifications = async () => {
    try {
      const { data } = await apiClient.get('/settings/notifications?limit=25');
      setItems(data.items || []);
      setUnread(Number(data.unread_count || 0));
    } catch {
      // Silencioso si no hay negocio seleccionado aún
    }
  };

  useEffect(() => {
    loadNotifications();
    const onRefresh = () => loadNotifications();
    window.addEventListener('db_updated', onRefresh);
    const timer = setInterval(loadNotifications, 45000);
    return () => {
      window.removeEventListener('db_updated', onRefresh);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const markRead = async (id: string) => {
    try {
      await apiClient.post(`/settings/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await apiClient.post('/settings/notifications/read-all');
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
    } catch {
      // ignore
    }
  };

  const severityIcon = (sev: string) => {
    if (sev === 'success') return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />;
    if (sev === 'warning') return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />;
    if (sev === 'error') return <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />;
    return <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) loadNotifications();
        }}
        title={t('Notificaciones y alertas')}
        className="relative p-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70 bg-white/70 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition"
      >
        <Bell className="w-4 h-4 text-slate-700 dark:text-slate-200" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Centro de Alertas')}</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {unread > 0 ? t('{{v0}} sin leer', { v0: unread }) : t('Todo al día')}
              </p>
            </div>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />  {t('Marcar todo')} </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                 {t('No hay notificaciones registradas aún.')} </div>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 flex gap-3 transition ${
                    n.is_read ? 'opacity-70' : 'bg-sky-50/40 dark:bg-sky-900/10'
                  }`}
                >
                  {severityIcon(n.severity)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {n.title}
                      </p>
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={() => markRead(n.id)}
                          title={t('Marcar como leída')}
                          className="text-slate-400 hover:text-emerald-500 p-0.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400">{n.category}</span>
                      {n.link_url && (
                        <button
                          type="button"
                          onClick={() => {
                            markRead(n.id);
                            setOpen(false);
                            navigate(n.link_url!);
                          }}
                          className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
                        >
                           {t('Abrir')} <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
