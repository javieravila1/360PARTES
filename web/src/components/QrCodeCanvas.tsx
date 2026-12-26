import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { generateBrandedQrDataUrl, type BrandedQrStyle } from '../utils/brandedQr';

interface QrCodeCanvasProps {
  value: string;
  size?: number;
  className?: string;
  logoUrl?: string | null;
  brandName?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  withLogo?: boolean;
  qrStyle?: BrandedQrStyle;
  downloadable?: boolean;
  downloadFilename?: string;
}

export default function QrCodeCanvas({
  value,
  size = 180,
  className = '',
  logoUrl,
  brandName,
  primaryColor,
  accentColor,
  withLogo,
  qrStyle,
  downloadable = false,
  downloadFilename = 'qr-negocio.png',
}: QrCodeCanvasProps) {
  const { t } = useTranslation();
  const [dataUrl, setDataUrl] = useState<string>('');
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const tenantBranding = useAuthStore((s) => s.user?.tenant_config?.branding);
  const receiptSettings = useAuthStore((s) => s.user?.tenant_config?.settings?.receipt);

  const resolvedLogo =
    logoUrl !== undefined
      ? logoUrl
      : currentBusiness?.logo || tenantBranding?.logo_url || '/logo.png';
  const resolvedBrand =
    brandName !== undefined
      ? brandName
      : currentBusiness?.name || tenantBranding?.brand_name || '360PARTES';
  const resolvedPrimary =
    primaryColor !== undefined
      ? primaryColor
      : tenantBranding?.primary_color || '#0F4C81';
  const resolvedAccent =
    accentColor !== undefined
      ? accentColor
      : tenantBranding?.accent_color || resolvedPrimary;
  const resolvedWithLogo =
    withLogo !== undefined ? withLogo : receiptSettings?.qr_with_logo !== false;
  const resolvedStyle: BrandedQrStyle =
    qrStyle || receiptSettings?.qr_style || 'rounded';

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl('');
      return;
    }
    generateBrandedQrDataUrl({
      value,
      size: Math.max(size, 220),
      logoUrl: resolvedLogo,
      brandName: resolvedBrand,
      primaryColor: resolvedPrimary,
      accentColor: resolvedAccent,
      withLogo: resolvedWithLogo,
      style: resolvedStyle,
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [
    value,
    size,
    resolvedLogo,
    resolvedBrand,
    resolvedPrimary,
    resolvedAccent,
    resolvedWithLogo,
    resolvedStyle,
  ]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse ${className}`}
      />
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <img
        src={dataUrl}
        alt={`Código QR · ${resolvedBrand}`}
        width={size}
        height={size}
        className={`rounded-2xl bg-white p-2 shadow-md border border-slate-200/80 ${className}`}
      />
      {downloadable && (
        <a
          href={dataUrl}
          download={downloadFilename}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition"
        >
          <Download className="w-3.5 h-3.5" /> {t('Descargar QR PNG')}
        </a>
      )}
    </div>
  );
}
