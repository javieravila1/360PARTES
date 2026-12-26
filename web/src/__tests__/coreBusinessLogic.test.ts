import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.hoisted(() => {
  const storage = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => { storage.set(k, String(v)); },
    removeItem: (k: string) => { storage.delete(k); },
    clear: () => { storage.clear(); },
  };
  (globalThis as any).localStorage = mockStorage;
  (globalThis as any).window = {
    location: {
      hostname: '360partes.cloud',
      protocol: 'https:',
      origin: 'https://360partes.cloud',
      pathname: '/',
      search: '',
    },
    localStorage: mockStorage,
  };
  (globalThis as any).document = { cookie: '' };
});

import { mapRawExcelRows } from '../components/ExcelProductImportModal';
import { businessPath, extractModuleSlugFromPath } from '../utils/routes';
import { useAuthStore } from '../store/authStore';

describe('Excel Onboarding Express mapper', () => {
  it('maps Spanish and English Excel headers and parses COP money safely', () => {
    const parsed = mapRawExcelRows([
      {
        SKU: 'REP-001',
        Nombre: 'Kit Arrastre 428H',
        Categoría: 'Transmisión',
        Marca: 'Cassarella',
        Precio_Compra: '$52.000',
        Precio_Venta: '89.000',
        Stock_Inicial: '15',
        Stock_Minimo: '4',
      },
      {
        code: 'LUB-002',
        name: 'Aceite 10W-40',
        category: 'Lubricantes',
        cost: 24000,
        price: 38500,
        qty: 10,
      },
      {
        SKU: 'EMPTY-ROW',
        Nombre: '   ',
      },
    ]);

    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({
      sku: 'REP-001',
      name: 'Kit Arrastre 428H',
      category_name: 'Transmisión',
      brand_name: 'Cassarella',
      cost_price: 52000,
      selling_price: 89000,
      current_stock: 15,
      min_stock: 4,
    });
    expect(parsed[1]).toMatchObject({
      sku: 'LUB-002',
      name: 'Aceite 10W-40',
      cost_price: 24000,
      selling_price: 38500,
      current_stock: 10,
      min_stock: 5,
    });
  });
});

describe('Multi-tenant routes helper', () => {
  it('builds and extracts clean Spanish module paths', () => {
    const bid = '871cae8a-830e-496a-8b15-7af6078728eb';
    const path = businessPath(bid, 'punto-de-venta');
    expect(path).toBe(`/b/${bid}/punto-de-venta`);
    expect(extractModuleSlugFromPath(path)).toBe('punto-de-venta');
  });
});

describe('AuthStore billing module enforcement', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false, userLoaded: false });
  });

  it('never locks core modules for LIFETIME_CORE founder even if add-ons expire', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      userLoaded: true,
      user: {
        id: 'owner-founder',
        email: 'yadiscc@hotmail.com',
        first_name: 'Admin',
        last_name: 'Fundador',
        is_active: true,
        global_role: 'USER',
        is_superadmin: false,
        is_staff_only: false,
        can_manage_businesses: true,
        roles: ['OWNER'],
        businesses_count: 16,
        tenant_config: {
          branding: {} as any,
          enabled_modules: {
            pos: true,
            inventory: true,
            electronic_invoicing: true,
            online_payments: true,
          },
          permissions_matrix: {},
          billing: {
            billing_model: 'LIFETIME_CORE',
            billing_cycle: 'MONTHLY',
            is_lifetime_core: true,
            core_status: 'active',
            core_locked: false,
            core_warning: false,
            addons_status: 'suspended',
            addons_locked: true,
            addons_warning: true,
          },
        },
      },
    });

    const hasModule = useAuthStore.getState().hasModule;
    expect(hasModule('pos')).toBe(true);
    expect(hasModule('inventory')).toBe(true);
    expect(hasModule('electronic_invoicing')).toBe(false);
    expect(hasModule('online_payments')).toBe(false);
  });

  it('soft-locks modules for expired SAAS_SUBSCRIPTION after grace period', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      userLoaded: true,
      user: {
        id: 'owner-saas',
        email: 'nuevo@empresa.com',
        first_name: 'Nuevo',
        last_name: 'Cliente',
        is_active: true,
        global_role: 'USER',
        is_superadmin: false,
        is_staff_only: false,
        can_manage_businesses: true,
        roles: ['OWNER'],
        businesses_count: 1,
        tenant_config: {
          branding: {} as any,
          enabled_modules: { pos: true, inventory: true },
          permissions_matrix: {},
          billing: {
            billing_model: 'SAAS_SUBSCRIPTION',
            billing_cycle: 'MONTHLY',
            is_lifetime_core: false,
            core_status: 'suspended',
            core_locked: true,
            core_warning: true,
            addons_status: 'suspended',
            addons_locked: true,
            addons_warning: true,
          },
        },
      },
    });

    const hasModule = useAuthStore.getState().hasModule;
    expect(hasModule('pos')).toBe(false);
    expect(hasModule('inventory')).toBe(false);
  });
});


describe('SystemTooltip positioning', () => {
  it('places sidebar tooltips to the right and flips near viewport edges', async () => {
    const { computeTooltipPosition } = await import('../components/SystemTooltip');
    const rightPos = computeTooltipPosition(
      { top: 120, bottom: 164, left: 14, right: 58, width: 44, height: 44 },
      { width: 1280, height: 800 },
      'right'
    );
    expect(rightPos.placement).toBe('right');
    expect(rightPos.left).toBe(68);

    const topBarAuto = computeTooltipPosition(
      { top: 10, bottom: 46, left: 600, right: 636, width: 36, height: 36 },
      { width: 1280, height: 800 }
    );
    expect(topBarAuto.placement).toBe('bottom');
  });
});

describe('Offline-First Desktop API Cache', () => {
  it('determines cacheable GET endpoints and isolates keys by user and business', async () => {
    const {
      isCacheableGetUrl,
      buildOfflineCacheKey,
      saveOfflineGetResponse,
      loadOfflineGetResponse,
    } = await import('../utils/offlineApiCache');

    expect(isCacheableGetUrl('/products/')).toBe(true);
    expect(isCacheableGetUrl('/businesses/')).toBe(true);
    expect(isCacheableGetUrl('/health')).toBe(false);
    expect(isCacheableGetUrl('/auth/logout')).toBe(false);

    const k1 = buildOfflineCacheKey('/products/', { limit: 50, page: 1 }, 'biz-1', 'user-a');
    const k2 = buildOfflineCacheKey('/products/', { page: 1, limit: 50 }, 'biz-1', 'user-a');
    const kOtherBiz = buildOfflineCacheKey('/products/', { limit: 50, page: 1 }, 'biz-2', 'user-a');
    expect(k1).toBe(k2);
    expect(k1).not.toBe(kOtherBiz);

    await saveOfflineGetResponse({
      key: k1,
      url: '/products/',
      businessId: 'biz-1',
      updatedAt: Date.now(),
      data: [{ id: 'p1', name: 'Filtro de aceite' }],
    });
    const loaded = await loadOfflineGetResponse(k1);
    expect(loaded?.data).toEqual([{ id: 'p1', name: 'Filtro de aceite' }]);
  });
});

describe('Login Design customization helper', () => {
  it('merges custom login config with safe defaults', async () => {
    const { resolveLoginDesign, DEFAULT_LOGIN_DESIGN } = await import('../pages/auth/Login');
    const custom = resolveLoginDesign({
      layout: 'centered',
      theme: 'dark',
      background_style: 'gradient',
      headline: 'Portal Comercial AutoMax',
      show_feature_cards: false,
    });
    expect(custom.layout).toBe('centered');
    expect(custom.theme).toBe('dark');
    expect(custom.background_style).toBe('gradient');
    expect(custom.headline).toBe('Portal Comercial AutoMax');
    expect(custom.show_feature_cards).toBe(false);
    expect(custom.button_text).toBe(DEFAULT_LOGIN_DESIGN.button_text);
  });
});

describe('Message templates & Code128 barcode helpers', () => {
  it('renders WhatsApp message templates and normalizes Colombian mobile numbers', async () => {
    const { renderMessageTemplate, buildWhatsAppUrl } = await import('../utils/messageTemplates');
    const text = renderMessageTemplate(
      'Hola {cliente}, factura {factura} en {empresa} por {total}.',
      { cliente: 'Luis', factura: 'FAC-100', empresa: 'AutoMax', total: '$120.000' }
    );
    expect(text).toBe('Hola Luis, factura FAC-100 en AutoMax por $120.000.');

    const url = buildWhatsAppUrl('310 369 0094', text);
    expect(url.startsWith('https://wa.me/573103690094?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(text);
  });

  it('generates valid Code128B SVG markup for product SKUs', async () => {
    const { encodeCode128BSvg } = await import('../components/BarcodeLabelModal');
    const { svg, width } = encodeCode128BSvg('REP-4501');
    expect(svg).toContain('<svg');
    expect(svg).toContain('<rect');
    expect(width).toBeGreaterThan(100);
  });
});

describe('Enterprise pricing engine & receipt signature', () => {
  it('applies customer price list, product fixed override, and automatic volume tier', async () => {
    const { DEFAULT_PRICE_LISTS, resolveUnitPrice } = await import('../utils/pricingEngine');

    const workshop = resolveUnitPrice(100000, DEFAULT_PRICE_LISTS, 'workshop', 2);
    expect(workshop.unitPrice).toBe(90000);
    expect(workshop.appliedListId).toBe('workshop');
    expect(workshop.isVolumeTier).toBe(false);

    const volume = resolveUnitPrice(100000, DEFAULT_PRICE_LISTS, 'public', 6);
    expect(volume.unitPrice).toBe(82000);
    expect(volume.appliedListId).toBe('wholesale');
    expect(volume.isVolumeTier).toBe(true);

    const fixedOverride = resolveUnitPrice(100000, DEFAULT_PRICE_LISTS, 'workshop', 1, {
      workshop: 84500,
    });
    expect(fixedOverride.unitPrice).toBe(84500);
  });

  it('renders authorized signature and commercial stamp in receipt HTML when enabled', async () => {
    const { buildReceiptHtml } = await import('../utils/formatting');
    const html = buildReceiptHtml({
      invoiceNumber: 'FAC-999',
      dateStr: '2026-12-23',
      paymentMethod: 'EFECTIVO',
      subtotal: 50000,
      discount: 0,
      tax: 0,
      total: 50000,
      items: [{ name: 'Filtro', quantity: 1, unit_price: 50000, total: 50000 }],
      businessName: 'AutoMax',
      settings: {
        receipt: {
          paper_width: 'A4',
          show_logo: true,
          show_tax_id: true,
          show_address: true,
          show_phone: true,
          show_tax_breakdown: true,
          show_payment_method: true,
          show_qr: false,
          header_text: '',
          footer_text: 'Gracias',
          warranty_text: '',
          show_signature: true,
          signature_label: 'Gerencia Comercial',
          signature_image_url: '/uploads/firma.png',
          stamp_image_url: '/uploads/sello.png',
        },
      },
    });
    expect(html).toContain('Gerencia Comercial');
    expect(html).toContain('/uploads/firma.png');
    expect(html).toContain('/uploads/sello.png');
  });

  it('renders Quote with prices and Delivery Note without prices', async () => {
    const { buildCommercialDocHtml } = await import('../utils/formatting');
    const quoteHtml = buildCommercialDocHtml({
      docType: 'QUOTE',
      docNumber: 'COT-0001',
      statusLabel: 'Aprobada',
      dateStr: '2026-12-25',
      validUntil: '2027-01-10',
      customerName: 'Taller Norte',
      items: [{ name: 'Kit Arrastre', quantity: 2, unit_price: 85000, total: 170000 }],
      subtotal: 170000,
      discount: 0,
      tax: 0,
      total: 170000,
      businessName: 'AutoMax',
    });
    expect(quoteHtml).toContain('COTIZACIÓN COMERCIAL');
    expect(quoteHtml).toContain('COT-0001');
    expect(quoteHtml).toContain('TOTAL');

    const remisionHtml = buildCommercialDocHtml({
      docType: 'DELIVERY_NOTE',
      docNumber: 'REM-0001',
      statusLabel: 'Entregada',
      dateStr: '2026-12-25',
      customerName: 'Taller Norte',
      items: [{ name: 'Kit Arrastre', quantity: 2, unit_price: 85000, total: 170000 }],
      subtotal: 170000,
      discount: 0,
      tax: 0,
      total: 170000,
      businessName: 'AutoMax',
    });
    expect(remisionHtml).toContain('REMISIÓN DE ENTREGA');
    expect(remisionHtml).toContain('Recibido a Satisfacción');
    expect(remisionHtml).not.toContain('V. Unitario');
  });

  it('translates ES and EN keys cleanly via i18n helper', async () => {
    const { translateKey } = await import('../i18n/translations');
    const { translateUiTextToEn } = await import('../i18n/fullDictionary');
    expect(translateKey('es', 'nav.pos')).toBe('Punto de Venta');
    expect(translateKey('en', 'nav.pos')).toBe('Point of Sale');
    expect(translateKey('en', 'portal.title')).toBe('B2B Customer Portal');

    // Diccionario global, extendido y patrones dinámicos
    expect(translateUiTextToEn('Operación comercial y analítica')).toBe('Commercial operations & analytics');
    expect(translateUiTextToEn('Facturación bruta del periodo')).toBe('Gross revenue for the period');
    expect(translateUiTextToEn('Egresos operativos registrados')).toBe('Recorded operating expenses');
    expect(translateUiTextToEn('TABLERO OPERATIVO')).toBe('OPERATIONAL DASHBOARD');
    expect(translateUiTextToEn('Venta registrada con éxito')).toBe('Sale recorded successfully');
    expect(translateUiTextToEn('Hola, Demo QA 360PARTES')).toBe('Hello, Demo QA 360PARTES');
    expect(translateUiTextToEn('Stock crítico (1)')).toBe('Critical stock (1)');
    expect(translateUiTextToEn('Utilidad: $4.505.350')).toBe('Profit: $4.505.350');
    expect(translateUiTextToEn('18 referencias · 1 en stock crítico')).toBe('18 items · 1 in critical stock');
    expect(translateUiTextToEn('hace 5 min')).toBe('5 min ago');
    expect(translateUiTextToEn('Paso 2 de 3')).toBe('Step 2 of 3');
    expect(translateUiTextToEn('Vence en 3 días')).toBe('Due in 3 days');
    // Puntuación preservada y textos compuestos
    expect(translateUiTextToEn('Categoría:')).toBe('Category:');
    expect(translateUiTextToEn('Stock bajo (24)')).toBe('Low Stock (24)');
    expect(translateUiTextToEn('Inventario · 12 productos')).toBe('Inventory · 12 products');
    expect(translateUiTextToEn('Editar Producto')).toBe('Edit Product');
    expect(translateUiTextToEn('Buscar proveedores...')).toBe('Search suppliers...');
    // No muta datos puros de usuario (montos, correos, URLs, nombres propios)
    expect(translateUiTextToEn('$ 7.387.350')).toBeNull();
    expect(translateUiTextToEn('demo.qa@360partes.cloud')).toBeNull();
    expect(translateUiTextToEn('Pastillas de Freno Cerámica Delantera')).toBeNull();
    expect(translateUiTextToEn('Taller Motos El Rayo SAS')).toBeNull();
  });
});
