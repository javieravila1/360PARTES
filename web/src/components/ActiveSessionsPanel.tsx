import { useEffect, useMemo, useState } from 'react';
import {
  Monitor,
  Smartphone,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  RefreshCw,
  MapPin,
  Search,
  Globe,
  Building2,
  Clock,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import TablePagination from './TablePagination';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n/i18n';

export interface ActiveSessionItem {
  id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  user_role_label?: string;
  owner_id?: string | null;
  owner_brand_name?: string;
  device_type: 'WEB' | 'MOBILE' | string;
  device_name: string;
  browser?: string | null;
  os_name?: string | null;
  ip_address?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  isp?: string | null;
  location_label: string;
  risk_level: 'low' | 'medium' | 'high' | string;
  is_active?: boolean;
  is_current: boolean;
  created_at?: string | null;
  last_seen_at?: string | null;
  revoked_at?: string | null;
}

interface SessionsResponse {
  total_active: number;
  total_closed?: number;
  total_records?: number;
  remote_count: number;
  high_risk_count: number;
  mobile_count: number;
  desktop_count?: number;
  web_count: number;
  items: ActiveSessionItem[];
}

function formatDateTimeCo(iso?: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

function formatRelativeTime(iso?: string | null): string {
  if (!iso) return i18n.t('reciente');
  try {
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return i18n.t('hace unos segundos');
    const min = Math.floor(diffSec / 60);
    if (min < 60) return i18n.t('hace {{v0}} min', { v0: min });
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return i18n.t('hace {{v0}} h', { v0: hrs });
    const days = Math.floor(hrs / 24);
    return days === 1 ? i18n.t('hace 1 día') : i18n.t('hace {{v0}} días', { v0: days });
  } catch {
    return i18n.t('reciente');
  }
}

export default function ActiveSessionsPanel({
  mode = 'self',
  owners = [],
}: {
  mode?: 'self' | 'superadmin';
  owners?: Array<{ id: string; first_name: string; last_name: string; email: string }>;
}) {
  const { t } = useTranslation();
  const isSuperAdmin = mode === 'superadmin';
  const [data, setData] = useState<SessionsResponse>({
    total_active: 0,
    total_closed: 0,
    total_records: 0,
    remote_count: 0,
    high_risk_count: 0,
    mobile_count: 0,
    web_count: 0,
    items: [],
  });
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);

  // Filtros (historial completo por defecto: activas + inactivas)
  const [search, setSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState<'ALL' | 'WEB' | 'DESKTOP' | 'MOBILE'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const loadSessions = async () => {
    setLoading(true);
    try {
      const endpoint = isSuperAdmin ? '/superadmin/sessions' : '/auth/sessions';
      const params: Record<string, string> = {
        include_closed: 'true',
      };
      if (isSuperAdmin && deviceFilter !== 'ALL') params.device_type = deviceFilter;
      if (isSuperAdmin && ownerFilter) params.owner_id = ownerFilter;

      const res = await apiClient.get<SessionsResponse>(endpoint, { params });
      setData(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudieron cargar las sesiones.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, [mode, deviceFilter, ownerFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, deviceFilter, statusFilter, ownerFilter]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.items.filter((s) => {
      const active = s.is_active !== false;
      if (statusFilter === 'ACTIVE' && !active) return false;
      if (statusFilter === 'INACTIVE' && active) return false;
      if (!isSuperAdmin && deviceFilter !== 'ALL' && s.device_type !== deviceFilter) return false;
      if (!q) return true;
      return [
        s.device_name,
        s.browser,
        s.os_name,
        s.ip_address,
        s.location_label,
        s.user_name,
        s.user_email,
        s.owner_brand_name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [data.items, search, deviceFilter, statusFilter, isSuperAdmin]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage]);

  const totalClosedCount = useMemo(
    () => data.total_closed ?? data.items.filter((s) => s.is_active === false).length,
    [data.total_closed, data.items]
  );

  const handleRevokeOne = async (sessionId: string) => {
    setRevokingId(sessionId);
    try {
      const endpoint = isSuperAdmin ? `/superadmin/sessions/${sessionId}` : `/auth/sessions/${sessionId}`;
      await apiClient.delete(endpoint);
      toast.success(t('Sesión cerrada remotamente.'));
      await loadSessions();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo cerrar esa sesión.'));
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeOthers = async () => {
    if (data.remote_count === 0) return;
    setRevokingOthers(true);
    try {
      if (isSuperAdmin) {
        const res = await apiClient.post('/superadmin/sessions/revoke-others', {
          user_id: ownerFilter || null,
        });
        toast.success(t('Se cerraron {{v0}} sesiones remotas.', { v0: res.data?.revoked_count ?? 0 }));
      } else {
        const res = await apiClient.post('/auth/sessions/revoke-others');
        toast.success(t('Se cerraron {{v0}} sesiones remotas.', { v0: res.data?.revoked_count ?? 0 }));
      }
      await loadSessions();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error cerrando las demás sesiones.'));
    } finally {
      setRevokingOthers(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Encabezado estilo Seguridad > Sesiones */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
             {t('Seguridad &gt; Sesiones')} </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {isSuperAdmin ? t('Sesiones e historial de toda la plataforma') : t('Sesiones, dispositivos e historial')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isSuperAdmin
              ? t('Historial completo de sesiones activas e inactivas (Web y App Móvil) de dueños y empleados, con ciudad y departamento exactos.')
              : t('Registro de sesiones activas e inactivas de tu cuenta (navegador web y App Móvil Android) con cierre remoto inmediato.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadSessions}
            disabled={loading}
            className="btn-secondary text-xs px-3.5 py-2"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
             {t('Actualizar')} </button>

          {data.remote_count > 0 && (
            <button
              type="button"
              disabled={revokingOthers}
              onClick={handleRevokeOthers}
              className="btn-danger text-xs px-4 py-2"
            >
              <LogOut size={14} />
              {revokingOthers
                ? t('Cerrando...')
                : t('Cerrar las demás sesiones ({{v0}})', { v0: data.remote_count })}
            </button>
          )}
        </div>
      </div>

      {/* KPIs superiores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="floating-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Sesiones activas')}</span>
            <Monitor size={16} className="text-sky-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-3xl font-bold font-mono-num text-sky-500">
              {data.total_active}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {data.remote_count}  {t('remota')}{data.remote_count === 1 ? '' : 's'} · {totalClosedCount}  {t('inactiva')}{totalClosedCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="floating-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Canales conectados')}</span>
            <Smartphone size={16} className="text-indigo-500" />
          </div>
          <div className="mt-2 flex items-center gap-2.5 flex-wrap text-sm font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white font-mono-num">
              <Globe size={14} className="text-sky-500" /> {data.web_count} Web
            </span>
            <span className="text-slate-400">·</span>
            <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white font-mono-num">
              <Monitor size={14} className="text-indigo-400" /> {data.desktop_count ?? 0} PC
            </span>
            <span className="text-slate-400">·</span>
            <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white font-mono-num">
              <Smartphone size={14} className="text-emerald-500" /> {data.mobile_count}  {t('Móvil')} </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
             {t('Sincronizado entre Web, App Escritorio Windows y Android')} </p>
        </div>

        <div className="floating-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Sesiones de riesgo alto')}</span>
            <ShieldAlert size={16} className={data.high_risk_count > 0 ? 'text-rose-500' : 'text-emerald-500'} />
          </div>
          <div className="mt-2">
            <span
              className={`text-3xl font-bold font-mono-num ${
                data.high_risk_count > 0 ? 'text-rose-500' : 'text-emerald-500'
              }`}
            >
              {data.high_risk_count}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
             {t('Revisa el detalle y ciérralas si no las reconoces')} </p>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="floating-card p-3.5 flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isSuperAdmin
                ? t('Buscar por usuario, correo, IP, ciudad o departamento...')
                : t('Filtrar por dispositivo, IP, ciudad o departamento...')
            }
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && owners.length > 0 && (
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="input-field sm:w-56 text-xs"
            >
              <option value="">{t('Todos los dueños y empleados')}</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.first_name} {o.last_name} ({o.email})
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/[0.1] p-0.5 bg-slate-100/70 dark:bg-white/[0.04]">
            {([
              { id: 'ALL', label: t('Todas ({{v0}})', { v0: data.items.length }) },
              { id: 'ACTIVE', label: t('Activas ({{v0}})', { v0: data.total_active }) },
              { id: 'INACTIVE', label: t('Inactivas ({{v0}})', { v0: totalClosedCount }) },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-no-auto-icon="true"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/[0.1] p-0.5 bg-slate-100/70 dark:bg-white/[0.04]">
            {(['ALL', 'WEB', 'DESKTOP', 'MOBILE'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                data-no-auto-icon="true"
                onClick={() => setDeviceFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  deviceFilter === tab
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === 'ALL' ? t('Todos') : tab === 'WEB' ? 'Web' : tab === 'DESKTOP' ? t('PC Windows') : t('App Móvil')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabla principal estilo GlobalEDB Health 360° */}
      <div className="floating-container overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">{t('Dispositivo')}</th>
                {isSuperAdmin && <th className="py-3.5 px-4">{t('Usuario y Empresa')}</th>}
                <th className="py-3.5 px-4">{t('IP y Ubicación')}</th>
                <th className="py-3.5 px-4">{t('Inicio · Última actividad')}</th>
                <th className="py-3.5 px-4">{t('Estado')}</th>
                <th className="py-3.5 px-4 text-right">{t('Acción')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
              {loading ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 6 : 5} className="py-10 text-center text-slate-500">
                     {t('Cargando historial de sesiones...')} </td>
                </tr>
              ) : paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 6 : 5} className="py-10 text-center text-slate-500">
                     {t('No se encontraron registros de sesiones con estos filtros.')} </td>
                </tr>
              ) : (
                paginatedItems.map((s) => {
                  const isMobile = s.device_type === 'MOBILE';
                  const isDesktop = s.device_type === 'DESKTOP';
                  const isActive = s.is_active !== false;
                  return (
                    <tr
                      key={s.id}
                      className={`hover:bg-slate-50/70 dark:hover:bg-white/[0.025] transition-colors ${
                        isActive ? '' : 'opacity-75'
                      }`}
                    >
                      {/* Dispositivo */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isMobile
                                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/25'
                                : isDesktop
                                  ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25'
                                  : 'bg-sky-500/15 text-sky-500 border border-sky-500/25'
                            }`}
                          >
                            {isMobile ? <Smartphone size={17} /> : <Monitor size={17} />}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <span>{s.device_name}</span>
                              {isMobile && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9.5px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                                   {t('MÓVIL')} </span>
                              )}
                              {isDesktop && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9.5px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                                   {t('PC WINDOWS')} </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {[s.browser, s.os_name].filter(Boolean).join(' · ') || t('Dispositivo identificado')}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Usuario (solo SuperAdmin) */}
                      {isSuperAdmin && (
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                            <span>{s.user_name}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold ${
                                s.user_role_label === 'SuperAdmin'
                                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                                  : s.user_role_label === 'Dueño'
                                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                                    : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                              }`}
                            >
                              {s.user_role_label}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate">{s.user_email}</div>
                          {s.owner_brand_name && (
                            <div className="text-[10.5px] text-slate-400 inline-flex items-center gap-1 mt-0.5">
                              <Building2 size={10} /> {s.owner_brand_name}
                            </div>
                          )}
                        </td>
                      )}

                      {/* IP y Ubicación exacta (Ciudad, Departamento) */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {s.ip_address || '—'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin size={11} className="text-sky-500 shrink-0" />
                          <span>{s.location_label}</span>
                        </div>
                      </td>

                      {/* Inicio y última actividad */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {formatDateTimeCo(s.created_at)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 mt-0.5">
                          <Clock size={10.5} />
                          {!isActive && s.revoked_at
                            ? t('Cerrada {{v0}}', { v0: formatRelativeTime(s.revoked_at) })
                            : formatRelativeTime(s.last_seen_at || s.created_at)}
                        </div>
                      </td>

                      {/* Estado y riesgo */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {isActive ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              {s.is_current ? t('Activa · Este equipo') : t('Activa')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-400/25">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                               {t('Inactiva')} </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                              s.risk_level === 'high'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'
                                : s.risk_level === 'medium'
                                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25'
                            }`}
                          >
                            {s.risk_level === 'high' ? (
                              <ShieldAlert size={12} />
                            ) : (
                              <ShieldCheck size={12} />
                            )}
                            {s.risk_level === 'high'
                              ? t('Riesgo alto')
                              : s.risk_level === 'medium'
                                ? t('Riesgo medio')
                                : t('Riesgo bajo')}
                          </span>
                        </div>
                      </td>

                      {/* Acción */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {!isActive ? (
                          <span className="text-[11px] text-slate-400">
                            {s.revoked_at ? t('Cerrada · {{v0}}', { v0: formatDateTimeCo(s.revoked_at) }) : t('Sesión finalizada')}
                          </span>
                        ) : s.is_current ? (
                          <span className="text-xs italic text-slate-400">{t('Sesión actual')}</span>
                        ) : (
                          <button
                            type="button"
                            disabled={revokingId === s.id}
                            onClick={() => handleRevokeOne(s.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-300 dark:border-white/[0.14] bg-white/80 dark:bg-white/[0.04] hover:border-rose-500/50 hover:text-rose-500 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                          >
                            <LogOut size={13} />
                            {revokingId === s.id ? t('Cerrando...') : t('Cerrar sesión')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredItems.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
