import { FileText, X, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import AnimatedModal from './AnimatedModal';
import { useTranslation } from 'react-i18next';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose?: () => void;
  onAccept: () => void;
  brandName?: string;
  mandatory?: boolean;
  loading?: boolean;
}

const POLICY_SECTIONS = [
  {
    title: '1. Tratamiento y Custodia de Datos Personales y Comerciales',
    body: (brand: string) =>
      `De conformidad con la Ley Estatutaria 1581 de 2012 y el Decreto 1377 de 2013 de la República de Colombia, los datos personales, fiscales, financieros y de identificación comercial recolectados en ${brand} son tratados bajo estrictos estándares de confidencialidad, integridad y disponibilidad, con cifrado en reposo (Fernet / AES-256) y cifrado en tránsito (TLS 1.3).`,
  },
  {
    title: '2. Finalidad del Tratamiento',
    body: () =>
      'La recolección y tratamiento de la información tiene como finalidad la operación comercial multi-sede, control de inventarios y trazabilidad por lotes, punto de venta, gestión de clientes y proveedores, procesamiento de pagos omnicanales, facturación electrónica ante la DIAN/Factus, auditoría de seguridad y prevención de accesos no autorizados.',
  },
  {
    title: '3. Derechos del Titular (Habeas Data)',
    body: () =>
      'El titular de los datos personales tiene derecho en todo momento a conocer, actualizar, rectificar y solicitar la supresión de su información, así como revocar la autorización otorgada, salvo cuando exista un deber legal o contractual de conservación contable y tributaria conforme a la normativa colombiana vigente.',
  },
  {
    title: '4. Seguridad, Historial de Accesos y Responsable de Datos',
    body: (brand: string) =>
      `${brand} mantiene bitácora de auditoría inmutable, historial cifrado de contraseñas para impedir reutilización y controles de aislamiento multi-tenant por empresa. Para consultas o reclamos de Habeas Data puedes comunicarte con el Oficial de Protección de Datos en privacidad@360partes.cloud.`,
  },
];

export function PrivacyPolicyModal({
  open,
  onClose,
  onAccept,
  brandName = '360PARTES',
  mandatory = false,
  loading = false,
}: PrivacyPolicyModalProps) {
  const { t } = useTranslation();
  return (
    <AnimatedModal
      open={open}
      onClose={mandatory ? undefined : onClose}
      closeOnBackdrop={!mandatory}
      maxWidthClass="max-w-xl"
    >
      <div className="rounded-2xl bg-[#111C2D] border border-slate-700/80 shadow-2xl overflow-hidden text-slate-100">
        {/* Cabecera estilo referencia */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                 {t('Política de Tratamiento de Datos Personales (Ley 1581 de 2012)')} </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                 {t('Régimen General de Protección de Datos Personales · República de Colombia')} </p>
            </div>
          </div>
          {!mandatory && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label={t('Cerrar')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Bloques numerados */}
        <div className="px-6 pb-4 max-h-[62vh] overflow-y-auto space-y-3">
          {POLICY_SECTIONS.map((sec) => (
            <div
              key={t(sec.title)}
              className="rounded-xl bg-[#0D1624] border border-slate-700/60 p-4 space-y-1.5"
            >
              <h3 className="text-xs sm:text-[13px] font-bold text-sky-400">{sec.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{sec.body(brandName)}</p>
            </div>
          ))}
        </div>

        {/* Pie de acción */}
        <div className="px-6 py-4 border-t border-slate-800/80 flex items-center justify-between gap-3 bg-[#0D1522]">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />  {t('Versión 2026.1 · Cumplimiento Habeas Data')} </span>
          <button
            type="button"
            disabled={loading}
            onClick={onAccept}
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] text-white text-xs font-bold shadow-lg shadow-sky-500/25 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? t('Registrando...') : t('Entendido y Aceptado')}
          </button>
        </div>
      </div>
    </AnimatedModal>
  );
}

/** Página pública /privacidad indexable por Google */
export function PrivacyPolicyPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-[#040B14] text-slate-100 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6 animate-page-enter">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400 hover:text-sky-300 transition"
          >
            <ArrowLeft className="w-4 h-4" />  {t('Volver a 360PARTES')} </Link>
          <span className="text-xs text-slate-500 font-mono">{t('Versión 2026.1')}</span>
        </div>

        <div className="rounded-3xl bg-[#0B1422] border border-slate-800 p-6 sm:p-10 space-y-6 shadow-2xl">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                 {t('Política de Privacidad y Tratamiento de Datos Personales')} </h1>
              <p className="text-sm text-slate-400 mt-1">
                 {t('Ley Estatutaria 1581 de 2012 · Decreto 1377 de 2013 · 360PARTES Cloud ERP')} </p>
            </div>
          </div>

          <div className="space-y-4">
            {POLICY_SECTIONS.map((sec) => (
              <section
                key={sec.title}
                className="rounded-2xl bg-[#070E19] border border-slate-800/80 p-5 space-y-2"
              >
                <h2 className="text-sm font-bold text-sky-400">{sec.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{sec.body('360PARTES')}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicyModal;
