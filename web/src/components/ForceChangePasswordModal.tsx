import { useState } from 'react';
import { CheckCircle2, Circle, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import AnimatedModal from './AnimatedModal';
import { useTranslation } from 'react-i18next';

const PASSWORD_RULES = [
  { id: 'len', label: 'Mínimo 8 caracteres', test: (p: string) => p.length >= 8 },
  { id: 'upper', label: 'Al menos una mayúscula (A-Z)', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'Al menos una minúscula (a-z)', test: (p: string) => /[a-z]/.test(p) },
  { id: 'num', label: 'Al menos un número (0-9)', test: (p: string) => /\d/.test(p) },
  { id: 'sym', label: 'Al menos un carácter especial (@#$!*...)', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export default function ForceChangePasswordModal({ open }: { open: boolean }) {
  const { t } = useTranslation();
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const logout = useAuthStore((s) => s.logout);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);

  const passedCount = PASSWORD_RULES.filter((r) => r.test(newPassword)).length;
  const allValid = passedCount === PASSWORD_RULES.length && newPassword === confirmPassword && currentPassword.length > 0;

  const strengthColor =
    passedCount <= 2 ? 'bg-rose-500' : passedCount <= 4 ? 'bg-amber-500' : 'bg-emerald-500';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error(t('Las contraseñas nuevas no coinciden.'));
      return;
    }
    if (passedCount < PASSWORD_RULES.length) {
      toast.warning(t('Cumple todos los requisitos de seguridad antes de continuar.'));
      return;
    }
    setSaving(true);
    try {
      await apiClient.put('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      toast.success(t('¡Contraseña personal configurada! Ya puedes operar el sistema.'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await fetchMe();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo actualizar la contraseña.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatedModal open={open} closeOnBackdrop={false} maxWidthClass="max-w-md">
      <div className="rounded-2xl bg-[#0F172A] border border-slate-700/80 shadow-2xl overflow-hidden text-slate-100">
        <div className="px-6 pt-6 pb-4 border-b border-slate-800 flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">{t('Cambia tu Contraseña Inicial')}</h2>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
               {t('Por seguridad, en tu primer ingreso debes reemplazar la contraseña temporal por una clave personal única.')} </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="rounded-xl bg-sky-500/10 border border-sky-500/25 p-3 flex items-start gap-2 text-[11px] text-sky-200">
            <ShieldAlert className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>
               {t('El sistema guarda un historial cifrado de contraseñas: no podrás reutilizar claves usadas anteriormente.')} </span>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">{t('Contraseña temporal actual')}</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={t('Ingresa la contraseña temporal')}
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-sky-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">{t('Nueva contraseña personal')}</label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t('Crea una contraseña segura')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-sky-500 outline-none"
            />
            {/* Barra de fortaleza */}
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${strengthColor}`}
                style={{ width: `${(passedCount / PASSWORD_RULES.length) * 100}%` }}
              />
            </div>
            <ul className="mt-2.5 space-y-1">
              {PASSWORD_RULES.map((rule) => {
                const ok = rule.test(newPassword);
                return (
                  <li
                    key={rule.id}
                    className={`flex items-center gap-1.5 text-[11px] transition-colors ${
                      ok ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5 opacity-50" />}
                    {t(rule.label)}
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">{t('Confirmar nueva contraseña')}</label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('Repite tu nueva contraseña')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-sky-500 outline-none"
            />
            {confirmPassword && confirmPassword !== newPassword && (
              <p className="text-[11px] text-rose-400 mt-1">{t('Las contraseñas no coinciden.')}</p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => logout()}
              className="px-3.5 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
               {t('Cerrar sesión')} </button>
            <button
              type="submit"
              disabled={!allValid || saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-600/25 transition disabled:opacity-45 cursor-pointer"
            >
              {saving ? t('Guardando...') : t('Establecer mi Contraseña')}
            </button>
          </div>
        </form>
      </div>
    </AnimatedModal>
  );
}
