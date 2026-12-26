import { useState, useEffect } from 'react';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import {
  Database,
  Server,
  Settings2,
  Activity,
  HardDriveDownload,
  Key,
  Eye,
  EyeOff,
  Sliders,
  Users,
} from 'lucide-react';
import StaffManagementSection from '../../components/StaffManagementSection';
import OwnerSystemHub from './OwnerSystemHub';
import OperationalSettingsPanel from './OperationalSettingsPanel';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';

export default function Configuration() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const hasModule = useAuthStore((s) => s.hasModule);
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const [section, setSection] = useState<'system' | 'operational' | 'staff' | 'account'>('system');
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '' });
  const [emailData, setEmailData] = useState({ currentPassword: '', newEmail: '' });
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    checkStatus();
    setIsMaintenance(localStorage.getItem('maintenance_mode') === 'true');
  }, []);

  const checkStatus = async () => {
    setBackendStatus('checking');
    try {
      const res = await apiClient.get('/health');
      setBackendStatus(res.data?.status === 'ok' ? 'online' : 'offline');
    } catch {
      setBackendStatus('offline');
    }
  };

  const handleBackup = async () => {
    try {
      toast.info(t('Iniciando copia de seguridad...'), { autoClose: 2000 });
      const res = await apiClient.post('/system/backup', {}, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      let filename = 'backup.dump';
      const disposition = res.headers['content-disposition'];
      if (disposition && disposition.includes('filename=')) {
        filename = disposition.split('filename=')[1].replace(/"/g, '');
      }
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(t('Backup descargado correctamente'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al generar el backup'));
    }
  };

  const toggleMaintenance = () => {
    const newVal = !isMaintenance;
    setIsMaintenance(newVal);
    localStorage.setItem('maintenance_mode', String(newVal));
    toast.success(newVal ? 'Modo mantenimiento activado' : 'Modo mantenimiento desactivado');
    if (newVal) {
      setTimeout(() => window.location.reload(), 1200);
    }
  };

  const handleChangePassword = async () => {
    try {
      await apiClient.put('/auth/change-password', {
        current_password: passwords.current,
        new_password: passwords.new,
      });
      toast.success(t('Contraseña actualizada correctamente'));
      setPasswords({ current: '', new: '' });
    } catch (e: any) {
      toast.error(e.response?.data?.detail || t('Error al cambiar contraseña'));
    }
  };

  const handleChangeEmail = async () => {
    try {
      await apiClient.put('/auth/change-email', {
        current_password: emailData.currentPassword,
        new_email: emailData.newEmail,
      });
      toast.success(t('Correo actualizado correctamente'));
      setEmailData({ currentPassword: '', newEmail: '' });
    } catch (e: any) {
      toast.error(e.response?.data?.detail || t('Error al cambiar correo'));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <Settings2 size={22} />
             {t('Configuración y Entorno')} </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
             {t('Administra tu plan, permisos, apariencia, equipo de encargados y seguridad.')} </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { k: 'system', label: t('Mi Plan y Apariencia'), icon: Sliders },
            { k: 'operational', label: t('Parametrización Operativa'), icon: Settings2 },
            ...(!user?.is_employee && hasModule('staff') && hasPermission('staff', 'view')
              ? [{ k: 'staff', label: t('Encargados y Permisos'), icon: Users }]
              : []),
            { k: 'account', label: t('Cuenta y Servidor'), icon: Server },
          ].map((t) => {
            const Icon = t.icon;
            const active = section === t.k;
            return (
              <button
                key={t.k}
                onClick={() => setSection(t.k as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium border transition ${
                  active
                    ? 'text-white border-transparent'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
              >
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {section === 'system' && <OwnerSystemHub embedded />}

      {section === 'operational' && <OperationalSettingsPanel />}

      {section === 'staff' && !user?.is_employee && hasModule('staff') && hasPermission('staff', 'view') && (
        <StaffManagementSection />
      )}

      {section === 'account' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Estado del Servidor */}
          <div className="floating-card p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800">
                <Server size={19} />
              </div>
              <div>
                <h2 className="text-base font-semibold">{t('Estado del Servidor')}</h2>
                <p className="text-xs text-slate-500">{t('Conectividad API y almacenamiento NVMe')}</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-md border border-slate-200 dark:border-slate-700">
              <span className="text-sm font-medium">{t('API Backend')}</span>
              {backendStatus === 'checking' && <span className="text-xs font-mono-num text-slate-500">{t('COMPROBANDO...')}</span>}
              {backendStatus === 'online' && (
                <span className="erp-badge bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{t('EN LÍNEA')}</span>
              )}
              {backendStatus === 'offline' && (
                <span className="erp-badge bg-rose-500/15 text-rose-700 dark:text-rose-300">{t('FUERA DE LÍNEA')}</span>
              )}
            </div>

            <button onClick={checkStatus} className="btn-secondary w-full">
              <Activity size={16} />  {t('Revisar Estado')} </button>
          </div>

          {/* Backup BD */}
          {!user?.is_employee && hasModule('backups') && hasPermission('system', 'backup') && (
            <div className="floating-card p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800">
                  <Database size={19} />
                </div>
                <div>
                  <h2 className="text-base font-semibold">{t('Respaldo de Base de Datos')}</h2>
                  <p className="text-xs text-slate-500">{t('Exportación manual PostgreSQL (.dump)')}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                 {t('Descarga una copia de seguridad íntegra en formato comprimido para resguardo local.')} </p>
              <button onClick={handleBackup} className="btn-primary w-full">
                <HardDriveDownload size={16} />  {t('Generar Backup (.dump)')} </button>
            </div>
          )}

          {/* Seguridad de la Cuenta */}
          <div className="floating-card p-5 md:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800">
                <Key size={19} />
              </div>
              <div>
                <h2 className="text-base font-semibold">{t('Seguridad de la Cuenta')}</h2>
                <p className="text-xs text-slate-500">{t('Actualiza tus credenciales de acceso')}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800 pb-2">
                   {t('Cambiar Correo')} </h3>
                <div>
                  <label className="label-field">{t('Nuevo correo')}</label>
                  <input
                    type="email"
                    value={emailData.newEmail}
                    onChange={(e) => setEmailData({ ...emailData, newEmail: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="relative">
                  <label className="label-field">{t('Contraseña actual')}</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={emailData.currentPassword}
                    onChange={(e) => setEmailData({ ...emailData, currentPassword: e.target.value })}
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="absolute right-3 top-7 text-slate-400"
                  >
                    {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <button
                  onClick={handleChangeEmail}
                  disabled={!emailData.currentPassword || !emailData.newEmail}
                  className="btn-primary w-full"
                >
                   {t('Actualizar Correo')} </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800 pb-2">
                   {t('Cambiar Contraseña')} </h3>
                <div>
                  <label className="label-field">{t('Contraseña actual')}</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{t('Nueva contraseña')}</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={passwords.new}
                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                    className="input-field"
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  disabled={!passwords.current || !passwords.new}
                  className="btn-secondary w-full"
                >
                   {t('Actualizar Contraseña')} </button>
              </div>
            </div>
          </div>

          {!user?.is_employee && (
            <div className="floating-card p-5 md:col-span-2 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold">{t('Modo Mantenimiento Local')}</h2>
                <p className="text-xs text-slate-500">{t('Bloquea temporalmente esta terminal web')}</p>
              </div>
              <button onClick={toggleMaintenance} className="btn-secondary">
                {isMaintenance ? t('Desactivar Mantenimiento') : t('Activar Mantenimiento')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
