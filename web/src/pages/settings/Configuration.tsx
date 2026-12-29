import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import {
  Database,
  Server,
  Settings2,
  Activity,
  HardDriveDownload,
  FileArchive,
  ShieldCheck,
  Loader2,
  Key,
  Eye,
  EyeOff,
  Sliders,
  Users,
  Search,
  ArrowLeft,
  ArrowRight,
  Palette,
  Building2,
  MapPin,
  Globe,
  Receipt,
  Hash,
  BadgePercent,
  Gift,
  ShoppingBag,
  KeyRound,
  PackageCheck,
  ListChecks,
  Sparkles,
  Zap,
  Webhook,
  MonitorSmartphone,
} from 'lucide-react';
import StaffManagementSection from '../../components/StaffManagementSection';
import OwnerSystemHub from './OwnerSystemHub';
import OperationalSettingsPanel, { type OperationalSubTab } from './OperationalSettingsPanel';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { businessPath } from '../../utils/routes';
import { useTranslation } from 'react-i18next';

type SectionKey = 'hub' | 'system' | 'operational' | 'staff' | 'account';

interface SettingCardDef {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  keywords: string;
  onOpen: () => void;
  visible?: boolean;
}

export default function Configuration() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const hasModule = useAuthStore((s) => s.hasModule);
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const [section, setSection] = useState<SectionKey>('hub');
  const [operationalTab, setOperationalTab] = useState<OperationalSubTab>('localization');
  const [hubSearch, setHubSearch] = useState('');
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '' });
  const [emailData, setEmailData] = useState({ currentPassword: '', newEmail: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [backupLoading, setBackupLoading] = useState<null | 'sql' | 'zip' | 'dump'>(null);
  const [backupSummary, setBackupSummary] = useState<{
    businesses_count: number;
    tables_count: number;
    staff_count: number;
  } | null>(null);

  const isOwnerOrSuper = !user?.is_employee || user?.is_superadmin;
  const canManageStaff = !user?.is_employee && hasModule('staff') && hasPermission('staff', 'view');

  // Deep link support (?open=receipt, ?open=localization, ?open=staff, ?open=account, ?open=system)
  useEffect(() => {
    const openParam = (searchParams.get('open') || '').trim().toLowerCase();
    if (!openParam) return;
    if (openParam === 'system' || openParam === 'brand') {
      setSection('system');
    } else if (openParam === 'staff' && canManageStaff) {
      setSection('staff');
    } else if (openParam === 'account' || openParam === 'backup') {
      setSection('account');
    } else {
      setOperationalTab(openParam as OperationalSubTab);
      setSection('operational');
    }
    const next = new URLSearchParams(searchParams);
    next.delete('open');
    setSearchParams(next, { replace: true });
  }, [searchParams, canManageStaff, setSearchParams]);

  useEffect(() => {
    checkStatus();
    setIsMaintenance(localStorage.getItem('maintenance_mode') === 'true');
  }, []);

  useEffect(() => {
    if (
      section === 'account' &&
      user &&
      !user.is_superadmin &&
      !user.is_employee &&
      hasModule('backups') &&
      hasPermission('system', 'backup')
    ) {
      apiClient
        .get('/tenant/backup/summary')
        .then((res) => {
          if (res.data) {
            setBackupSummary({
              businesses_count: Number(res.data.businesses_count || 0),
              tables_count: Number(res.data.tables_count || 0),
              staff_count: Number(res.data.staff_count || 0),
            });
          }
        })
        .catch(() => {});
    }
  }, [section, user]);

  const checkStatus = async () => {
    setBackendStatus('checking');
    try {
      const res = await apiClient.get('/health');
      setBackendStatus(res.data?.status === 'ok' ? 'online' : 'offline');
    } catch {
      setBackendStatus('offline');
    }
  };

  const triggerBlobDownload = (data: BlobPart, headers: Record<string, any>, fallbackName: string) => {
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement('a');
    link.href = url;
    let filename = fallbackName;
    const disposition = headers['content-disposition'];
    if (disposition && disposition.includes('filename=')) {
      filename = disposition.split('filename=')[1].replace(/"/g, '').trim();
    }
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  };

  const handleBackup = async (format: 'sql' | 'zip' | 'dump') => {
    if (backupLoading) return;
    setBackupLoading(format);
    try {
      toast.info(t('Iniciando copia de seguridad...'), { autoClose: 2000 });
      if (format === 'dump' && user?.is_superadmin) {
        const res = await apiClient.post('/system/backup', {}, { responseType: 'blob' });
        triggerBlobDownload(res.data, res.headers, 'backup.dump');
      } else {
        const fmt = format === 'zip' ? 'zip' : 'sql';
        const res = await apiClient.post(
          `/tenant/backup?format=${fmt}`,
          {},
          { responseType: 'blob' }
        );
        triggerBlobDownload(
          res.data,
          res.headers,
          fmt === 'zip' ? '360partes_portable.zip' : '360partes_dump.sql.gz'
        );
      }
      toast.success(t('Backup descargado correctamente'));
    } catch (e: any) {
      let detail = t('Error al generar el backup');
      try {
        if (e?.response?.data instanceof Blob) {
          const text = await e.response.data.text();
          const parsed = JSON.parse(text);
          if (parsed?.detail) detail = parsed.detail;
        } else if (e?.response?.data?.detail) {
          detail = e.response.data.detail;
        }
      } catch {
        // Mantener mensaje genérico
      }
      toast.error(detail);
    } finally {
      setBackupLoading(null);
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

  const openOpTab = (sub: OperationalSubTab) => {
    setOperationalTab(sub);
    setSection('operational');
  };

  const hubCategories = useMemo(
    () => [
      {
        id: 'business',
        title: '1. Mi Negocio y Marca',
        subtitle: 'Logo, colores, diseño visual y datos independientes por sucursal.',
        cards: [
          {
            id: 'brand',
            title: 'Apariencia, Logo y Mi Plan',
            description: 'Sube tu logo, cambia colores, tipografía, iconos del menú y revisa tu suscripción.',
            icon: Palette,
            color: '#38BDF8',
            keywords: 'logo marca colores apariencia tema oscuro claro fuente letra plan suscripcion login',
            onOpen: () => setSection('system'),
          },
          {
            id: 'branch_overrides',
            title: 'Personalizar cada Sucursal',
            description: 'Asigna logo, WhatsApp, encabezado de recibo o precios distintos a cada sede.',
            icon: Building2,
            color: '#818CF8',
            keywords: 'sede sucursal overrides tienda independiente whatsapp logo encabezado',
            onOpen: () => openOpTab('branch_overrides'),
          },
          {
            id: 'branch_geo',
            title: 'Ubicación y Mapa de Sede',
            description: 'Marca en el mapa la dirección exacta y ciudad de tu negocio.',
            icon: MapPin,
            color: '#F43F5E',
            keywords: 'mapa direccion ciudad gps ubicacion coordenadas dane',
            onOpen: () => openOpTab('branch_geo'),
            visible: hasModule('geo_maps'),
          },
        ] as SettingCardDef[],
      },
      {
        id: 'sales',
        title: '2. Ventas, Precios y Comprobantes',
        subtitle: 'Cómo cobras, qué IVA aplicas y cómo salen tus tickets y catálogo.',
        cards: [
          {
            id: 'localization',
            title: 'País, Moneda e Impuestos (IVA)',
            description: 'Elige tu país, moneda, porcentaje de IVA y tu enlace propio de acceso.',
            icon: Globe,
            color: '#0EA5E9',
            keywords: 'pais moneda iva impuesto porcentaje decimales zona horaria subdominio',
            onOpen: () => openOpTab('localization'),
          },
          {
            id: 'receipt',
            title: 'Diseño de Ticket y Factura PDF',
            description: 'Escoge entre 4 plantillas visuales, textos de pie de página, QR, firma y sello.',
            icon: Receipt,
            color: '#10B981',
            keywords: 'ticket recibo factura impresion termica 58mm 80mm pdf qr firma sello plantilla',
            onOpen: () => openOpTab('receipt'),
          },
          {
            id: 'sequences',
            title: 'Numeración de Facturas',
            description: 'Define prefijos y consecutivos de tus ventas, cotizaciones y devoluciones.',
            icon: Hash,
            color: '#F59E0B',
            keywords: 'numeracion consecutivos prefijo fac cotizacion resolucion numero factura',
            onOpen: () => openOpTab('sequences'),
          },
          {
            id: 'price_lists',
            title: 'Listas de Precios (Mayorista / VIP)',
            description: 'Crea tarifas especiales por tipo de cliente o descuentos por volumen.',
            icon: BadgePercent,
            color: '#A78BFA',
            keywords: 'precios listas mayorista taller distribuidor vip descuento tarifa',
            onOpen: () => openOpTab('price_lists'),
          },
          {
            id: 'promotions',
            title: 'Cupones, Combos y Puntos',
            description: 'Crea códigos de descuento, kits de productos y programa de fidelización.',
            icon: Gift,
            color: '#EC4899',
            keywords: 'cupones promociones descuentos combos kits puntos fidelizacion clientes',
            onOpen: () => openOpTab('promotions'),
          },
          {
            id: 'public_catalog',
            title: 'Catálogo Público y Pedidos WhatsApp',
            description: 'Comparte tu tienda en línea para recibir pedidos directo a tu WhatsApp.',
            icon: ShoppingBag,
            color: '#14B8A6',
            keywords: 'catalogo publico tienda online whatsapp pedidos portal clientes',
            onOpen: () => openOpTab('public_catalog'),
          },
        ] as SettingCardDef[],
      },
      {
        id: 'team',
        title: '3. Equipo, Roles y Seguridad',
        subtitle: 'Quién entra al sistema, qué puede hacer cada persona y seguridad de tu cuenta.',
        cards: [
          {
            id: 'roles_module',
            title: 'Roles y Permisos del Equipo',
            description: 'Crea roles (Cajero, Bodeguero, Supervisor), edita permisos y asígnalos en 1 clic.',
            icon: KeyRound,
            color: '#38BDF8',
            keywords: 'roles permisos cajero bodeguero supervisor empleados accesos restringir',
            onOpen: () => {
              if (currentBusiness) navigate(businessPath(currentBusiness.id, 'roles-permisos'));
              else openOpTab('roles');
            },
            visible: isOwnerOrSuper,
          },
          {
            id: 'staff_users',
            title: 'Crear y Gestionar Empleados',
            description: 'Agrega cuentas para tu equipo, asigna sedes o desactiva accesos.',
            icon: Users,
            color: '#34D399',
            keywords: 'empleados encargados usuarios vendedores crear usuario personal equipo',
            onOpen: () => setSection('staff'),
            visible: canManageStaff,
          },
          {
            id: 'deep_personalization',
            title: 'Formularios, PIN de Aprobación y Etapas',
            description: 'Exige PIN para descuentos altos, define campos obligatorios y pasos de compras/devoluciones.',
            icon: ShieldCheck,
            color: '#F59E0B',
            keywords: 'pin aprobacion supervisor formularios campos obligatorios ocultar etapas compras devoluciones',
            onOpen: () => openOpTab('deep_personalization'),
          },
          {
            id: 'sessions_link',
            title: 'Sesiones y Dispositivos Activos',
            description: 'Revisa en qué celulares o computadores está abierta tu cuenta y cierra sesiones.',
            icon: MonitorSmartphone,
            color: '#22D3EE',
            keywords: 'sesiones dispositivos cerrar sesion seguridad celular pc',
            onOpen: () => {
              if (currentBusiness) navigate(businessPath(currentBusiness.id, 'sesiones'));
            },
          },
          {
            id: 'account_security',
            title: 'Contraseña y Correo de Acceso',
            description: 'Cambia tu contraseña, correo principal o descarga tus respaldos de datos.',
            icon: Key,
            color: '#FB7185',
            keywords: 'contrasena clave password correo email cambiar cuenta seguridad',
            onOpen: () => setSection('account'),
          },
        ] as SettingCardDef[],
      },
      {
        id: 'ops',
        title: '4. Operación Diaria y Personalización',
        subtitle: 'Reglas de inventario, medios de pago, etiquetas de barras y alertas.',
        cards: [
          {
            id: 'rules',
            title: 'Reglas de Inventario y Costos',
            description: 'Controla si se permite vender sin stock, método FIFO/FEFO y alertas de margen.',
            icon: PackageCheck,
            color: '#60A5FA',
            keywords: 'stock inventario negativo fifo fefo lotes costos margen credito reglas',
            onOpen: () => openOpTab('rules'),
          },
          {
            id: 'catalogs',
            title: 'Medios de Pago y Categorías de Gastos',
            description: 'Personaliza los métodos de cobro (Nequi, Daviplata, Efectivo) y tipos de gasto.',
            icon: ListChecks,
            color: '#FBBF24',
            keywords: 'metodos pago nequi daviplata efectivo tarjeta gastos categorias unidades',
            onOpen: () => openOpTab('catalogs'),
          },
          {
            id: 'custom_fields',
            title: 'Campos Personalizados y Etiquetas de Barras',
            description: 'Agrega datos propios (ej. Placa, IMEI, Referencia) e imprime códigos de barras.',
            icon: Sliders,
            color: '#C084FC',
            keywords: 'campos personalizados placa imei codigo barras etiquetas impresion',
            onOpen: () => openOpTab('custom_fields'),
          },
          {
            id: 'ai_notif',
            title: 'Plantillas WhatsApp, Alertas e IA',
            description: 'Edita los mensajes que envías por WhatsApp y configura tu Copiloto IA.',
            icon: Sparkles,
            color: '#F59E0B',
            keywords: 'whatsapp mensajes plantillas alertas notificaciones ia copiloto',
            onOpen: () => openOpTab('ai_notif'),
          },
        ] as SettingCardDef[],
      },
      {
        id: 'tech',
        title: '5. Correos, Conexiones y Copias de Seguridad',
        subtitle: 'Respaldos de tu información, envíos automáticos y conexiones con otros programas.',
        cards: [
          {
            id: 'backups',
            title: 'Copias de Seguridad (.sql.gz / .zip)',
            description: 'Descarga una copia completa solo de tus tablas, ventas, productos y clientes.',
            icon: Database,
            color: '#10B981',
            keywords: 'backup respaldo copia seguridad descargar base datos sql zip excel',
            onOpen: () => setSection('account'),
          },
          {
            id: 'automations',
            title: 'Correos Automáticos y Remitente (SMTP)',
            description: 'Activa reportes automáticos de cierre diario y configura tu correo de envío.',
            icon: Zap,
            color: '#FB923C',
            keywords: 'correos automaticos cierre diario smtp remitente alertas automatizaciones',
            onOpen: () => openOpTab('automations'),
          },
          {
            id: 'integrations',
            title: 'Conexiones Externas (API y Webhooks)',
            description: 'Conecta 360PARTES con Zapier, Make, n8n o desarrollos a medida.',
            icon: Webhook,
            color: '#94A3B8',
            keywords: 'api key webhooks zapier n8n make integraciones tecnico desarrollador',
            onOpen: () => openOpTab('integrations'),
          },
        ] as SettingCardDef[],
      },
    ],
    [currentBusiness, isOwnerOrSuper, canManageStaff, hasModule, navigate]
  );

  const filteredCategories = useMemo(() => {
    const q = hubSearch.trim().toLowerCase();
    return hubCategories
      .map((cat) => ({
        ...cat,
        cards: cat.cards.filter((c) => {
          if (c.visible === false) return false;
          if (!q) return true;
          return (
            c.title.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            c.keywords.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((cat) => cat.cards.length > 0);
  }, [hubCategories, hubSearch]);

  const sectionLabels: Record<SectionKey, string> = {
    hub: 'Centro de Configuración',
    system: 'Mi Plan y Apariencia',
    operational: 'Ajustes Operativos',
    staff: 'Equipo y Encargados',
    account: 'Cuenta, Seguridad y Respaldos',
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-10">
      {/* Header / Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {section !== 'hub' && (
            <button
              type="button"
              onClick={() => setSection('hub')}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            >
              <ArrowLeft size={14} /> Centro de Configuración
            </button>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
              <Settings2 size={22} className="text-sky-500" />
              {t(sectionLabels[section])}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {section === 'hub'
                ? 'Encuentra cualquier ajuste en segundos buscando con tus propias palabras.'
                : 'Realiza tus ajustes y vuelve al centro de tarjetas cuando termines.'}
            </p>
          </div>
        </div>

        {/* Quick View Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { k: 'hub', label: 'Inicio (Tarjetas)', icon: Search },
            { k: 'system', label: t('Marca y Plan'), icon: Sliders },
            { k: 'operational', label: t('Ajustes Operativos'), icon: Settings2 },
            ...(canManageStaff ? [{ k: 'staff', label: t('Empleados'), icon: Users }] : []),
            { k: 'account', label: t('Cuenta y Backups'), icon: Server },
          ].map((item) => {
            const Icon = item.icon;
            const active = section === item.k;
            return (
              <button
                key={item.k}
                type="button"
                onClick={() => setSection(item.k as SectionKey)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'text-white border-transparent shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
              >
                <Icon size={14} /> {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* HUB DE TARJETAS BUSCABLES */}
      {section === 'hub' && (
        <div className="space-y-6">
          <ModuleQuickGuide
            moduleKey="configuration_hub"
            title="¿Por dónde empezar en Configuración?"
            subtitle="No tienes que tocar todo hoy: empieza por marca, IVA y diseño de ticket."
            firstVisitTitle="¡Bienvenido al Centro de Configuración!"
            firstVisitMessage="Agrupamos todos los ajustes en 5 bloques simples y con buscador en español normal. Si quieres cambiar el logo, el IVA o crear un cajero, solo escríbelo arriba y te llevamos directo."
            aiPrompt="Explícame en palabras simples qué 3 cosas básicas debo configurar primero en 360PARTES para dejar mi negocio listo para vender."
            steps={[
              {
                title: 'Empieza por lo básico',
                detail: 'Sube tu logo en "Apariencia y Marca", verifica tu moneda/IVA y elige una plantilla de ticket.',
              },
              {
                title: 'Usa el buscador en lenguaje normal',
                detail: 'Escribe cosas como "cambiar logo", "poner IVA", "crear cajero" o "copia de seguridad".',
              },
              {
                title: 'Activa lo avanzado solo cuando lo necesites',
                detail: 'Listas de precios, combos, correos automáticos o webhooks están aquí disponibles cuando tu negocio crezca.',
              },
            ]}
          />

          {/* Buscador grande estilo Apple / Shopify */}
          <div className="floating-container p-4 space-y-3">
            <div className="relative">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-500" />
              <input
                type="text"
                value={hubSearch}
                onChange={(e) => setHubSearch(e.target.value)}
                placeholder='¿Qué quieres configurar? Ej: "cambiar logo", "poner IVA", "diseñar ticket", "crear cajero", "backup"...'
                className="input-field w-full pl-11 pr-4 py-3 text-sm"
              />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 mr-1">Búsquedas rápidas:</span>
              {['logo', 'IVA', 'ticket', 'roles', 'WhatsApp', 'backup'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setHubSearch(chip)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 text-slate-600 dark:text-slate-300 font-medium transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
              {hubSearch && (
                <button
                  type="button"
                  onClick={() => setHubSearch('')}
                  className="text-[11px] px-2.5 py-1 rounded-full text-rose-500 hover:underline font-semibold cursor-pointer"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {/* 5 Categorías en tarjetas limpias */}
          {filteredCategories.length === 0 ? (
            <div className="floating-container p-10 text-center space-y-2">
              <p className="text-sm font-semibold">No encontramos ajustes para "{hubSearch}"</p>
              <p className="text-xs text-slate-500">
                Prueba con palabras como "logo", "IVA", "ticket", "empleados", "precios" o "backup".
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredCategories.map((cat) => (
                <section key={cat.id} className="space-y-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">{cat.title}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{cat.subtitle}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cat.cards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={card.onOpen}
                          className="group text-left floating-card p-4 flex items-start gap-3.5 hover:border-sky-500/50 transition-all cursor-pointer"
                        >
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${card.color}1F`, color: card.color }}
                          >
                            <Icon size={19} />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition">
                                {card.title}
                              </h3>
                              <ArrowRight
                                size={14}
                                className="text-slate-400 group-hover:text-sky-500 group-hover:translate-x-0.5 transition shrink-0"
                              />
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'system' && <OwnerSystemHub embedded />}

      {section === 'operational' && <OperationalSettingsPanel initialTab={operationalTab} />}

      {section === 'staff' && canManageStaff && <StaffManagementSection />}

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

          {/* Backup BD (aislado por dueño: SQL + ZIP; o pg_dump completo solo para SuperAdmin) */}
          {!user?.is_employee && hasModule('backups') && hasPermission('system', 'backup') && (
            <div className="floating-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800">
                    <Database size={19} />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold">{t('Respaldo de Base de Datos')}</h2>
                    <p className="text-xs text-slate-500">
                      {user?.is_superadmin
                        ? t('Exportación completa PostgreSQL (.dump · SuperAdmin)')
                        : t('Exportación aislada solo con tus sedes y tablas')}
                    </p>
                  </div>
                </div>
                {!user?.is_superadmin && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shrink-0">
                    <ShieldCheck size={12} /> {t('Aislado')}
                  </span>
                )}
              </div>

              {user?.is_superadmin ? (
                <>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {t('Descarga una copia de seguridad íntegra en formato comprimido para resguardo local.')}
                  </p>
                  <button
                    onClick={() => handleBackup('dump')}
                    disabled={Boolean(backupLoading)}
                    className="btn-primary w-full"
                  >
                    {backupLoading === 'dump' ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <HardDriveDownload size={16} />
                    )}
                    {t('Generar Backup Global (.dump)')}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {t(
                      'Descarga únicamente tus productos, ventas, compras, clientes, cartera, documentos y sedes. Por seguridad se excluyen contraseñas y llaves privadas.'
                    )}
                  </p>
                  {backupSummary && (
                    <div className="grid grid-cols-3 gap-2 text-center p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-[11px]">
                      <div>
                        <div className="font-mono-num font-bold text-slate-900 dark:text-white text-sm">
                          {backupSummary.businesses_count}
                        </div>
                        <div className="text-slate-500">{t('Sedes')}</div>
                      </div>
                      <div>
                        <div className="font-mono-num font-bold text-slate-900 dark:text-white text-sm">
                          {backupSummary.tables_count}
                        </div>
                        <div className="text-slate-500">{t('Tablas')}</div>
                      </div>
                      <div>
                        <div className="font-mono-num font-bold text-slate-900 dark:text-white text-sm">
                          {backupSummary.staff_count}
                        </div>
                        <div className="text-slate-500">{t('Encargados')}</div>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      onClick={() => handleBackup('sql')}
                      disabled={Boolean(backupLoading)}
                      className="btn-primary w-full justify-center text-xs"
                    >
                      {backupLoading === 'sql' ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <HardDriveDownload size={15} />
                      )}
                      {t('Descargar SQL (.sql.gz)')}
                    </button>
                    <button
                      onClick={() => handleBackup('zip')}
                      disabled={Boolean(backupLoading)}
                      className="btn-secondary w-full justify-center text-xs"
                    >
                      {backupLoading === 'zip' ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <FileArchive size={15} />
                      )}
                      {t('Portable CSV + JSON (.zip)')}
                    </button>
                  </div>
                </>
              )}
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
