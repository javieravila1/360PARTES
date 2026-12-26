import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileCheck2, Server, CreditCard, Database } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function TermsOfServicePage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-[#F4F8FF] dark:bg-[#070C16] text-slate-800 dark:text-slate-100 py-10 px-5 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-sky-500 transition"
          >
            <ArrowLeft size={14} />  {t('Volver a 360PARTES')} </Link>
          <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-bold">
             {t('Versión B2B · 2026.1 · Colombia')} </span>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-7 sm:p-10 shadow-xl space-y-7">
          <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <FileCheck2 size={15} />  {t('Contrato de Servicios SaaS y Acuerdo de Nivel de Servicio (SLA)')} </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
               {t('Términos y Condiciones de Uso — 360PARTES Cloud ERP')} </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
               {t('Última actualización: Diciembre de 2026 · Aplicable a clientes empresariales, comercios y distribuidoras que operan en 360partes.cloud y su aplicación móvil Android.')} </p>
          </div>

          <section className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard size={16} className="text-sky-500" />  {t('1. Modalidades de Licenciamiento y Facturación')} </h2>
            <p>
               {t('360PARTES ofrece dos modalidades comerciales claramente diferenciadas y visibles en el panel')} <strong>{t('Mi Plan y Apariencia')}</strong>  {t('de cada propietario:')} </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>{t('Suscripción SaaS Completa (Mensual o Anual):')}</strong> otorga acceso continuo a la plataforma web, app móvil Android, actualizaciones, soporte y los módulos incluidos en el plan contratado. Incluye avisos automáticos 5 días antes del vencimiento y un período de gracia configurable (estándar 5 días calendario). Si la suscripción no se renueva tras el período de gracia, el acceso operativo entra en pausa preventiva sin eliminar los datos del cliente.
              </li>
              <li>
                <strong>{t('Licencia Base Perpetua + Módulos Add-on (Clientes Fundadores):')}</strong>  {t('los clientes con licencia perpetua sobre el núcleo base mantienen acceso indefinido a su operación base (POS, inventario, lotes, compras, gastos, contactos, devoluciones y reportes). Los módulos adicionales avanzados (')}<em>{t('Facturación Electrónica DIAN/Factus, Pasarelas de Pago Online, Puente Contable, Georreferenciación y Copiloto IA')}</em>{t(') operan bajo suscripción independiente; en caso de no renovación de los add-ons, únicamente dichos módulos se desactivan manteniendo intacto el sistema base.')} </li>
            </ul>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Server size={16} className="text-emerald-500" />  {t('2. Disponibilidad (SLA 99.5%) y Respaldos Automáticos')} </h2>
            <p>
               {t('360PARTES opera sobre infraestructura en la nube con monitoreo continuo cada 5 minutos, cifrado TLS/HTTPS extremo a extremo y')} <strong>{t('respaldos automáticos diarios de base de datos con retención de 30 días')}</strong>{t('. Adicionalmente, el Punto de Venta cuenta con modo')} <strong>{t('Offline-First')}</strong>  {t('para continuar registrando ventas ante interrupciones temporales de internet en el local del cliente.')} </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Database size={16} className="text-amber-500" />  {t('3. Propiedad de los Datos y Portabilidad')} </h2>
            <p>
               {t('Toda la información comercial registrada (productos, precios, clientes, proveedores, ventas, facturas y movimientos) pertenece')} <strong>{t('100% al cliente propietario')}</strong>{t('. 360PARTES nunca comercializa ni comparte información de un tenant con terceros. El cliente puede exportar su catálogo, reportes y libros contables en Excel/CSV en cualquier momento, y en caso de cancelación conserva 30 días para solicitar una copia completa de sus datos.')} </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck size={16} className="text-indigo-500" />  {t('4. Facturación Electrónica DIAN / Factus y Pasarelas de Pago')} </h2>
            <p>
              Las pasarelas de pago (Wompi, Mercado Pago, Stripe, QR Bre-B) conectan directamente con la cuenta financiera del comercio propietario; 360PARTES actúa exclusivamente como software de gestión y no retiene ni intermedia fondos de las ventas del cliente. En Facturación Electrónica (Conexión Directa DIAN o Factus API), la veracidad tributaria de los NIT, tarifas de IVA, resoluciones y conceptos facturados corresponde al contribuyente emisor.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
               {t('5. Seguridad, Auditoría y Protección de Datos (Ley 1581 de 2012)')} </h2>
            <p>
               {t('Las credenciales sensibles (tokens Factus, llaves de pasarelas, certificados digitales')} <code>.p12</code>{t(') se almacenan cifradas en reposo con Fernet (AES-128-CBC + HMAC-SHA256) y toda mutación queda registrada en la bitácora de auditoría. El tratamiento de datos personales se rige además por nuestra')}{' '}
              <Link to="/privacidad" className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
                 {t('Política de Privacidad y Tratamiento de Datos Personales')} </Link>
              .
            </p>
          </section>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>{t('Soporte y administración comercial: alfredojoseperezmeza124@gmail.com · +57 310 369 0094')}</span>
            <Link to="/login" className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
               {t('Ir al inicio de sesión →')} </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TermsOfServicePage;
