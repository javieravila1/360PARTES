import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Palette,
  Settings,
  Shield,
  Sliders,
  Store,
  Search,
  Key,
  MonitorSmartphone,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { useTranslation } from 'react-i18next';
import { localizeVocabulary, useI18nStore } from '../i18n/translations';

interface UserProfileMenuProps {
  /** Acción opcional de cambio de contraseña (útil en vistas standalone como Disponibilidad). */
  onChangePasswordClick?: () => void;
}

export default function UserProfileMenu({ onChangePasswordClick }: UserProfileMenuProps) {
  const { t } = useTranslation();
  const lang = useI18nStore((s) => s.lang);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const hasModule = useAuthStore((s) => s.hasModule);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const branding = user?.tenant_config?.branding;
  const brandName = branding?.brand_name || '360PARTES';
  const primaryColor = branding?.primary_color || '#0F4C81';
  const bizPlural = localizeVocabulary(branding?.business_label_plural || 'Negocios', lang);

  const userFullName =
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || t('Usuario');

  const userInitials = (() => {
    const f = user?.first_name?.trim()?.[0] || '';
    const l = user?.last_name?.trim()?.[0] || '';
    if (f || l) return `${f}${l}`.toUpperCase();
    return (user?.email?.substring(0, 2) || 'US').toUpperCase();
  })();

  const userRoleLabel = user?.is_superadmin
    ? t('Superadministrador de Plataforma')
    : user?.is_employee || user?.is_staff_only
      ? t('Encargado · {{v0}}', { v0: brandName })
      : t('Propietario · {{v0}}', { v0: brandName });

  const inBusinessShell =
    Boolean(currentBusiness) &&
    !location.pathname.startsWith('/superadmin') &&
    !location.pathname.startsWith('/businesses') &&
    !location.pathname.startsWith('/availability') &&
    !location.pathname.startsWith('/my-system');

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const go = (to: string, state?: Record<string, any>) => {
    setOpen(false);
    navigate(to, state ? { state } : undefined);
  };

  const handleLogout = async () => {
    setOpen(false);
    navigate('/login', { replace: true });
    await logout();
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Perfil de usuario en la esquina superior derecha — cápsula Liquid Glass */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 liquid-glass-pill cursor-pointer"
        style={
          open
            ? {
                borderColor: primaryColor,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 0 0 2px color-mix(in srgb, ${primaryColor} 28%, transparent)`,
              }
            : undefined
        }
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 border"
          style={{
            backgroundColor: `color-mix(in srgb, ${primaryColor} 82%, black)`,
            borderColor: `color-mix(in srgb, ${primaryColor} 65%, white)`,
          }}
        >
          {userInitials}
        </div>
        <div className="hidden md:block text-left min-w-0 max-w-[180px]">
          <div className="text-[12.5px] font-semibold leading-tight text-slate-900 dark:text-slate-100 truncate">
            {userFullName}
          </div>
          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-tight truncate mt-0.5">
            {userRoleLabel}
          </div>
        </div>
        <ChevronDown
          size={13}
          className={`text-slate-400 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-2.5 w-64 liquid-glass-popover py-1.5 z-50"
        >
          {/* Cabecera del perfil */}
          <div className="px-3.5 py-2.5 border-b border-slate-200/70 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {userFullName}
            </div>
            <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {user?.email}
            </div>
            <span
              className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {user?.is_superadmin
                ? t('SuperAdmin')
                : user?.is_employee || user?.is_staff_only
                  ? t('Encargado')
                  : t('Propietario')}
            </span>
          </div>

          <div className="py-1 px-1.5 space-y-0.5">
            {user?.is_superadmin && !location.pathname.startsWith('/superadmin') && (
              <button
                type="button"
                onClick={() => go('/superadmin')}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Shield size={14} style={{ color: primaryColor }} />
                 {t('Consola SuperAdmin')} </button>
            )}

            {!user?.is_staff_only && !location.pathname.startsWith('/businesses') && (
              <button
                type="button"
                onClick={() => go('/businesses', { returnTo: location.pathname })}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Store size={14} className="text-slate-400" />
                {user?.is_superadmin ? t('Dueños Contratados') : t('Mis {{v0}}', { v0: bizPlural })}
              </button>
            )}

            {hasModule('availability') && (
              <button
                type="button"
                onClick={() =>
                  go(inBusinessShell ? '/global-stock' : '/availability', {
                    returnTo: location.pathname,
                  })
                }
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Search size={14} className="text-slate-400" />
                 {t('Disponibilidad Global')} </button>
            )}

            <button
              type="button"
              onClick={() =>
                go(inBusinessShell ? '/my-plan' : '/my-system', {
                  initialTab: 'overview',
                  returnTo: location.pathname,
                })
              }
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Sliders size={14} className="text-slate-400" />
               {t('Mi Plan y Permisos')} </button>

            <button
              type="button"
              onClick={() =>
                go(inBusinessShell ? '/my-plan' : '/my-system', {
                  initialTab: 'appearance',
                  returnTo: location.pathname,
                })
              }
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Palette size={14} style={{ color: primaryColor }} />
               {t('Personalización Visual')} </button>

            <button
              type="button"
              onClick={() =>
                user?.is_superadmin
                  ? go('/superadmin?tab=sessions')
                  : go(inBusinessShell ? '/my-plan' : '/my-system', {
                      initialTab: 'sessions',
                      returnTo: location.pathname,
                    })
              }
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <MonitorSmartphone size={14} className="text-sky-500" />
               {t('Sesiones y Dispositivos')} </button>

            {inBusinessShell && !user?.is_staff_only && (
              <button
                type="button"
                onClick={() => go('/config')}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Settings size={14} className="text-slate-400" />
                 {t('Configuración y Seguridad')} </button>
            )}

            {onChangePasswordClick && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onChangePasswordClick();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Key size={14} className="text-slate-400" />
                 {t('Cambiar Contraseña')} </button>
            )}
          </div>

          <div className="border-t border-slate-200/70 dark:border-slate-800 pt-1 px-1.5">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
            >
              <LogOut size={14} />
               {t('Cerrar sesión')} </button>
          </div>
        </div>
      )}
    </div>
  );
}
