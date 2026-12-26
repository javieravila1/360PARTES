import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { Plus, Edit, Trash2, Image as ImageIcon, Search, X, Upload, FolderTree, Tag, Barcode } from 'lucide-react';
import { toast } from 'react-toastify';
import { useBusinessStore } from '../../store/businessStore';
import { useAuthStore } from '../../store/authStore';
import { ExcelActions } from '../../components/ExcelActions';
import ExcelProductImportModal from '../../components/ExcelProductImportModal';
import BarcodeLabelModal from '../../components/BarcodeLabelModal';
import { SideDrawer } from '../../components/SideDrawer';
import { ProcessStepper } from '../../components/ProcessStepper';
import { SearchableSelect } from '../../components/SearchableSelect';
import TablePagination from '../../components/TablePagination';
import ColumnVisibilityMenu, { useColumnVisibility } from '../../components/ColumnVisibilityMenu';
import { DEFAULT_PRICE_LISTS } from '../../utils/pricingEngine';
import { DEFAULT_FORM_RULES } from '../../utils/formatting';
import { useTranslation } from 'react-i18next';

interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string;
  cost_price: number;
  selling_price: number;
  price_overrides?: Record<string, number> | null;
  current_stock: number;
  min_stock: number;
  brand_id?: string;
  category_id?: string;
  image?: string;
  image_url?: string;
  custom_attributes?: Record<string, any> | null;
}

interface Brand { id: string; name: string; }
interface Category { id: string; name: string; }

export default function Products() {
  const { t } = useTranslation();
  const { currentBusiness } = useBusinessStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const authUser = useAuthStore((s) => s.user);
  const customFieldsSchema = authUser?.tenant_config?.settings?.custom_fields_schema || [];
  const priceLists =
    authUser?.tenant_config?.settings?.price_lists && authUser.tenant_config.settings.price_lists.length > 0
      ? authUser.tenant_config.settings.price_lists
      : DEFAULT_PRICE_LISTS;
  const hideCosts = Boolean(
    authUser?.is_employee && authUser?.tenant_config?.employee_rules?.hide_costs_and_margins
  );
  const productTableCols = [
    { key: 'img', label: t('Imagen') },
    { key: 'sku', label: 'SKU' },
    { key: 'brand', label: t('Marca') },
    { key: 'category', label: t('Categoría') },
    { key: 'price', label: t('Precio') },
    { key: 'stock', label: t('Stock') },
    ...customFieldsSchema.map((cf) => ({ key: `cf_${cf.key}`, label: cf.label })),
  ];
  const {
    isVisible: isColVisible,
    toggleColumn: toggleProdCol,
    resetColumns: resetProdCols,
  } = useColumnVisibility('products', productTableCols);
  const [barcodeProduct, setBarcodeProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [userBusinesses, setUserBusinesses] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('page') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });
  const itemsPerPage = 10;
  
  const [searchTerm, setSearchTerm] = useState<string>(() => searchParams.get('q') || '');
  const [filterBrandId, setFilterBrandId] = useState<string>(() => searchParams.get('brand') || '');
  const [filterCategoryId, setFilterCategoryId] = useState<string>(() => searchParams.get('category') || '');
  const [stockFilter, setStockFilter] = useState<'all' | 'ok' | 'low' | 'out'>(() => {
    const raw = searchParams.get('stock');
    return raw === 'ok' || raw === 'low' || raw === 'out' ? raw : 'all';
  });
  const isFirstFilterMount = useRef(true);

  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const brandsMap = useMemo(() => new Map(brands.map(b => [b.id, b.name])), [brands]);
  const categoriesMap = useMemo(() => new Map(categories.map(c => [c.id, c.name])), [categories]);

  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        const term = searchTerm.trim().toLowerCase();
        const matchesSearch = !term || 
          p.name.toLowerCase().includes(term) || 
          (p.sku && p.sku.toLowerCase().includes(term));
        const matchesBrand = filterBrandId ? p.brand_id === filterBrandId : true;
        const matchesCategory = filterCategoryId ? p.category_id === filterCategoryId : true;
        const qty = Number(p.current_stock || 0);
        const minQty = Number(p.min_stock || 0);
        const matchesStock =
          stockFilter === 'all'
            ? true
            : stockFilter === 'out'
              ? qty <= 0
              : stockFilter === 'low'
                ? qty > 0 && qty <= minQty
                : qty > minQty;
        return matchesSearch && matchesBrand && matchesCategory && matchesStock;
      })
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' }));
  }, [products, searchTerm, filterBrandId, filterCategoryId, stockFilter]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    if (isFirstFilterMount.current) {
      isFirstFilterMount.current = false;
      return;
    }
    setCurrentPage(1);
  }, [searchTerm, filterBrandId, filterCategoryId, stockFilter]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (searchTerm.trim()) next.set('q', searchTerm.trim());
    if (filterBrandId) next.set('brand', filterBrandId);
    if (filterCategoryId) next.set('category', filterCategoryId);
    if (stockFilter !== 'all') next.set('stock', stockFilter);
    if (currentPage > 1) next.set('page', String(currentPage));
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [searchTerm, filterBrandId, filterCategoryId, stockFilter, currentPage, searchParams, setSearchParams]);

  const [showModal, setShowModal] = useState(false);
  const [productStep, setProductStep] = useState(0);
  const prodFormRules = {
    ...DEFAULT_FORM_RULES.products,
    ...(authUser?.tenant_config?.settings?.workspace_customization?.form_rules?.products || {}),
  };
  const [showExcelImport, setShowExcelImport] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [stockHistory, setStockHistory] = useState<any[]>([]);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [stockToAdd, setStockToAdd] = useState(0);
  const [costPriceToAdd, setCostPriceToAdd] = useState(0);
  const [sellingPriceToAdd, setSellingPriceToAdd] = useState(0);
  const [formData, setFormData] = useState<{
    name: string, sku: string, selling_price: number, cost_price: number, current_stock: number, image: string, brand_id: string, category_id: string, extra_business_ids: string[], custom_attributes: Record<string, any>, price_overrides: Record<string, number>
  }>({
    name: '', sku: '', selling_price: 0, cost_price: 0, current_stock: 0, image: '', brand_id: '', category_id: '', extra_business_ids: [], custom_attributes: {}, price_overrides: {}
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchData = async () => {
    try {
      const [prodRes, brandsRes, catRes, busRes] = await Promise.all([
        apiClient.get('/products/'),
        apiClient.get('/brands/'),
        apiClient.get('/categories/'),
        apiClient.get('/businesses/')
      ]);
      setProducts(
        prodRes.data
          .map((p: any) => ({
            ...p,
            selling_price: Number(p.selling_price || 0),
            cost_price: Number(p.cost_price || 0),
            current_stock: Number(p.current_stock || 0),
            min_stock: Number(p.min_stock || 0),
          }))
          .sort((a: any, b: any) => (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' }))
      );
      setBrands(brandsRes.data);
      setCategories(catRes.data);
      if (currentBusiness) {
        setUserBusinesses(busRes.data.map((b: any) => b.business).filter((b: any) => b.id !== currentBusiness.id));
      }
    } catch (error: any) {
      if (error?.code === 'ERR_CANCELED' || error?.response?.status === 401) return;
      toast.error(t('Error al cargar datos'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness) {
      fetchData();
    }
    const handler = () => { if (currentBusiness) fetchData(); };
    window.addEventListener('db_updated', handler);
    return () => window.removeEventListener('db_updated', handler);
  }, [currentBusiness]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const imgData = new FormData();
    imgData.append('file', file);

    setUploadingImage(true);
    try {
      const { data } = await apiClient.post('/files/upload', imgData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, image: data.url }));
      toast.success(t('Imagen subida correctamente'));
    } catch (error) {
      toast.error(t('Error al subir imagen'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    if (selectedProductId) {
      try {
        await apiClient.put(`/products/${selectedProductId}`, { image: null });
        setFormData(prev => ({ ...prev, image: '' }));
        setProducts(prev => prev.map(p => p.id === selectedProductId ? { ...p, image: undefined, image_url: undefined } : p));
        toast.success(t('Foto eliminada correctamente'));
      } catch (error) {
        toast.error(t('Error al eliminar la foto'));
      }
    } else {
      setFormData(prev => ({ ...prev, image: '' }));
      toast.info(t('Foto retirada'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/products/${id}`);
      toast.success(t('Producto eliminado'));
      setDeleteConfirmId(null);
      fetchData();
    } catch (error) {
      toast.error(t('Error al eliminar producto'));
    }
  };

  const handleEdit = (p: Product) => {
    setSelectedProductId(p.id);
    setFormData({
      name: p.name,
      sku: p.sku || '',
      selling_price: p.selling_price,
      cost_price: p.cost_price,
      current_stock: p.current_stock,
      image: p.image || p.image_url || '',
      brand_id: (p as any).brand_id || '',
      category_id: (p as any).category_id || '',
      extra_business_ids: [],
      custom_attributes: p.custom_attributes || {},
      price_overrides: p.price_overrides || {},
    });
    setProductStep(0);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setProductStep(0);
      return toast.warning(t('Por favor ingresa el nombre del producto'));
    }
    if (prodFormRules.sku?.visible !== false && prodFormRules.sku?.required && !formData.sku.trim()) {
      setProductStep(0);
      return toast.warning(t('El Código / SKU es obligatorio según tu configuración'));
    }
    if (prodFormRules.image?.visible !== false && prodFormRules.image?.required && !formData.image.trim()) {
      setProductStep(0);
      return toast.warning(t('La fotografía del producto es obligatoria según tu configuración'));
    }
    if (!formData.selling_price || formData.selling_price <= 0) {
      setProductStep(1);
      return toast.warning(t('Por favor define el precio sugerido de venta'));
    }
    if (prodFormRules.cost_price?.visible !== false && prodFormRules.cost_price?.required && !formData.cost_price) {
      setProductStep(1);
      return toast.warning(t('El costo de compra es obligatorio según tu configuración'));
    }
    if (prodFormRules.brand?.visible !== false && prodFormRules.brand?.required !== false && !formData.brand_id) {
      setProductStep(2);
      return toast.warning(t('Por favor selecciona una marca'));
    }
    if (prodFormRules.category?.visible !== false && prodFormRules.category?.required !== false && !formData.category_id) {
      setProductStep(2);
      return toast.warning(t('Por favor selecciona una categoría'));
    }

    try {
      const payload = {
        ...formData,
        image: formData.image?.trim() ? formData.image.trim() : null,
        brand_id: formData.brand_id,
        category_id: formData.category_id,
      };
      if (selectedProductId) {
        await apiClient.put(`/products/${selectedProductId}`, payload);
        toast.success(t('Producto actualizado exitosamente'));
      } else {
        await apiClient.post('/products/', payload);
        toast.success(t('Producto creado exitosamente'));
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error(t('Error al guardar producto'));
    }
  };

  return (
    <div className="max-w-full space-y-5">
      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">{t('Inventario de Productos')}</h1>
          <p className="erp-page-subtitle font-mono-num">
            {filteredProducts.length}  {t('registro')}{filteredProducts.length === 1 ? '' : 's'}  {t('en catálogo')} </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExcelActions data={filteredProducts} filename="Productos" />
          <button
            type="button"
            className="btn-secondary text-xs sm:text-sm"
            onClick={() => setShowExcelImport(true)}
            title={t('Importar catálogo masivo desde Excel')}
          >
            <Upload size={16} />  {t('Importar Excel')} </button>
          <button
            className="btn-primary text-xs sm:text-sm"
            onClick={() => {
              setSelectedProductId('');
              setFormData({ name: '', sku: '', selling_price: 0, cost_price: 0, current_stock: 0, image: '', brand_id: '', category_id: '', extra_business_ids: [], custom_attributes: {}, price_overrides: {} });
              setProductStep(0);
    setShowModal(true);
            }}
          >
            <Plus size={16} />  {t('Nuevo Producto')} </button>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="floating-card p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder={t('Buscar por nombre o SKU...')}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-[195px]">
            <SearchableSelect
              value={filterBrandId}
              onChange={setFilterBrandId}
              options={brands.map(b => ({ value: b.id, label: b.name }))}
              placeholder={t('Todas las marcas ({{v0}})', { v0: brands.length })}
              emptyLabel={`Todas las marcas (${brands.length})`}
              searchPlaceholder="Buscar marca..."
              icon={<Tag size={14} />}
            />
          </div>

          <div className="min-w-[205px]">
            <SearchableSelect
              value={filterCategoryId}
              onChange={setFilterCategoryId}
              options={categories.map(c => ({ value: c.id, label: c.name }))}
              placeholder={t('Todas las categorías ({{v0}})', { v0: categories.length })}
              emptyLabel={`Todas las categorías (${categories.length})`}
              searchPlaceholder="Buscar categoría..."
              icon={<FolderTree size={14} />}
            />
          </div>

          {(searchTerm || filterBrandId || filterCategoryId) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterBrandId('');
                setFilterCategoryId('');
              }}
              className="btn-secondary text-xs px-3 py-2 text-rose-600 dark:text-rose-400"
              title={t('Limpiar filtros')}
            >
              <X size={14} />  {t('Limpiar')} </button>
          )}
        </div>
      </div>

      <div className="table-container overflow-hidden">
        {/* Barra de estado estilo SaaS moderno (radio-pills) */}
        <div className="px-5 py-3 border-b border-slate-200/70 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-white/[0.015]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1">{t('Mostrar solo:')}</span>
            {([
              { id: 'all', label: t('Todos'), count: products.length },
              { id: 'ok', label: t('En stock'), count: products.filter((p) => Number(p.current_stock || 0) > Number(p.min_stock || 0)).length },
              { id: 'low', label: t('Stock bajo'), count: products.filter((p) => Number(p.current_stock || 0) > 0 && Number(p.current_stock || 0) <= Number(p.min_stock || 0)).length },
              { id: 'out', label: t('Agotados'), count: products.filter((p) => Number(p.current_stock || 0) <= 0).length },
            ] as const).map((opt) => {
              const active = stockFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setStockFilter(opt.id);
                    setCurrentPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full border-2 ${
                      active
                        ? 'border-sky-500 bg-sky-400'
                        : 'border-slate-400/60 bg-transparent'
                    }`}
                  />
                  <span>{opt.label}</span>
                  <span className="text-[10.5px] font-mono-num opacity-75">({opt.count})</span>
                </button>
              );
            })}
          </div>
          <ColumnVisibilityMenu
            columns={productTableCols}
            isVisible={isColVisible}
            onToggle={toggleProdCol}
            onReset={resetProdCols}
          />
        </div>

        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead className="bg-slate-100/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
            <tr>
              {isColVisible('img') && <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">{t('Img')}</th>}
              {isColVisible('sku') && <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">SKU</th>}
              <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">{t('Nombre')}</th>
              {isColVisible('brand') && <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">{t('Marca')}</th>}
              {isColVisible('category') && <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">{t('Categoría')}</th>}
              {isColVisible('price') && <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">{t('Precio')}</th>}
              {isColVisible('stock') && <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">{t('Stock')}</th>}
              {customFieldsSchema.map((cf) =>
                isColVisible(`cf_${cf.key}`) ? (
                  <th key={cf.key} className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider">
                    {cf.label}
                  </th>
                ) : null
              )}
              <th className="px-4 py-3 text-[11px] font-mono-num font-semibold text-slate-500 uppercase tracking-wider text-right">{t('Acciones')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {loading ? (
              <tr><td colSpan={15} className="px-4 py-8 text-center text-sm text-slate-500">{t('Cargando inventario...')}</td></tr>
            ) : filteredProducts.length === 0 ? (
              <tr><td colSpan={15} className="px-4 py-8 text-center text-sm text-slate-500">{t('No se encontraron productos con los filtros aplicados')}</td></tr>
            ) : (
              currentItems.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  {isColVisible('img') && (
                  <td className="px-4 py-3">
                    {(p.image || p.image_url) ? (
                      <img src={p.image || p.image_url} alt={p.name} className="w-10 h-10 rounded-md object-cover border border-slate-200 dark:border-slate-700" />
                    ) : (
                      <div className="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center text-slate-400">
                        <ImageIcon size={16} />
                      </div>
                    )}
                  </td>
                  )}
                  {isColVisible('sku') && <td className="px-4 py-3 text-xs text-slate-500 font-mono-num">{p.sku || '—'}</td>}
                  <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100">{p.name}</td>
                  {isColVisible('brand') && (
                  <td className="px-4 py-3 text-xs">
                    {p.brand_id && brandsMap.has(p.brand_id) ? (
                      <span className="erp-badge bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {brandsMap.get(p.brand_id)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  )}
                  {isColVisible('category') && (
                  <td className="px-4 py-3 text-xs">
                    {p.category_id && categoriesMap.has(p.category_id) ? (
                      <span className="erp-badge bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {categoriesMap.get(p.category_id)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  )}
                  {isColVisible('price') && <td className="px-4 py-3 text-sm font-mono-num font-semibold text-slate-900 dark:text-white">${Number(p.selling_price).toLocaleString()}</td>}
                  {isColVisible('stock') && (
                  <td className="px-4 py-3">
                    {(() => {
                      const qty = Number(p.current_stock || 0);
                      const minQty = Math.max(Number(p.min_stock || 1), 1);
                      const pct = qty <= 0 ? 0 : Math.min(100, Math.round((qty / (minQty * 3)) * 100));
                      const isOut = qty <= 0;
                      const isLow = qty > 0 && qty <= minQty;
                      const barColor = isOut
                        ? 'bg-rose-500'
                        : isLow
                          ? 'bg-amber-400'
                          : 'bg-emerald-500';
                      const pillColor = isOut
                        ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'
                        : isLow
                          ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25'
                          : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
                      return (
                        <div className="flex items-center gap-2.5 min-w-[110px]">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${Math.max(pct, isOut ? 0 : 12)}%` }}
                            />
                          </div>
                          <span className={`erp-badge border ${pillColor}`}>{qty}</span>
                        </div>
                      );
                    })()}
                  </td>
                  )}
                  {customFieldsSchema.map((cf) =>
                    isColVisible(`cf_${cf.key}`) ? (
                      <td key={cf.key} className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {p.custom_attributes?.[cf.key] ?? '—'}
                      </td>
                    ) : null
                  )}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button onClick={async () => {
                        setSelectedProductId(p.id);
                        try {
                          const { data } = await apiClient.get(`/products/${p.id}/history`);
                          setStockHistory(data);
                          setShowHistoryModal(true);
                        } catch (e) {
                          toast.error(t('Error al cargar historial'));
                        }
                      }} className="px-2 py-1 rounded text-[11px] font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                         {t('Historial')} </button>
                      <button onClick={() => { setSelectedProductId(p.id); setStockToAdd(0); setCostPriceToAdd(p.cost_price); setSellingPriceToAdd(p.selling_price); setShowStockModal(true); }} className="px-2 py-1 rounded text-[11px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20 transition">
                         {t('+ Stock')} </button>
                      <button onClick={() => setBarcodeProduct(p)} className="p-1.5 rounded text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-500/10 transition" title={t('Imprimir etiqueta código de barras')}><Barcode size={15} /></button>
                      <button onClick={() => handleEdit(p)} className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition" title={t('Editar')}><Edit size={15} /></button>
                      <button onClick={() => setDeleteConfirmId(p.id)} className="p-1.5 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 transition" title={t('Eliminar')}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredProducts.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Drawer: Crear / Editar Producto */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={selectedProductId ? t('Editar Producto') : t('Registrar Nuevo Producto')}
        subtitle={selectedProductId ? t('Actualiza especificaciones, precios, categoría o fotografía') : t('Agrega una referencia al catálogo paso a paso')}
        size="lg"
        footer={
          <div className="flex items-center justify-between gap-2.5 w-full">
            <button
              type="button"
              onClick={() => (productStep > 0 ? setProductStep(productStep - 1) : setShowModal(false))}
              className="btn-secondary"
            >
              {productStep > 0 ? t('Anterior') : t('Cancelar')}
            </button>
            <div className="flex items-center gap-2">
              {productStep < 2 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (productStep === 0 && !formData.name.trim()) {
                      toast.warning(t('Ingresa el nombre del producto para continuar.'));
                      return;
                    }
                    if (productStep === 1 && !formData.selling_price) {
                      toast.warning(t('Define el precio sugerido de venta para continuar.'));
                      return;
                    }
                    setProductStep(productStep + 1);
                  }}
                  className="btn-primary"
                >
                   {t('Siguiente paso')} </button>
              ) : (
                <button type="submit" form="product-form" disabled={uploadingImage} className="btn-primary disabled:opacity-50">
                  {uploadingImage ? t('Subiendo foto...') : selectedProductId ? t('Guardar cambios') : t('Guardar Producto')}
                </button>
              )}
            </div>
          </div>
        }
      >
        <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
          <ProcessStepper
            currentStep={productStep}
            onStepClick={(idx) => setProductStep(idx)}
            steps={[
              { id: 'identity', title: t('Identificación'), description: t('Foto, nombre y SKU') },
              { id: 'pricing', title: t('Precios y Stock'), description: t('Costo, venta y tarifas') },
              { id: 'classification', title: t('Clasificación'), description: t('Marca, categoría y sedes') },
            ]}
          />

          {/* PASO 1: Identificación y Foto */}
          {productStep === 0 && (
          <div className="space-y-4">
          {/* Imagen del producto */}
          {prodFormRules.image?.visible !== false && (
          <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <label className="label-field mb-0">{t('Imagen del Producto')}</label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t('JPG, PNG o WebP optimizado')}</p>
              </div>
              {formData.image && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 hover:bg-rose-500/20 transition cursor-pointer"
                >
                  <Trash2 size={13} />  {t('Eliminar foto')} </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-28 h-28 shrink-0 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col items-center justify-center relative overflow-hidden group">
                {formData.image ? (
                  <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center text-slate-400 dark:text-slate-500 p-2 text-center">
                    <ImageIcon size={24} className="mb-1" />
                    <span className="text-[10px]">{t('Sin imagen')}</span>
                  </div>
                )}

                {uploadingImage && (
                  <div className="absolute inset-0 bg-slate-950/75 flex items-center justify-center text-xs font-semibold text-white">
                     {t('Subiendo...')} </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  title={t('Haz clic para subir o reemplazar la foto')}
                />
              </div>

              <div className="flex-1 w-full space-y-2">
                <label className="btn-secondary text-xs w-full sm:w-auto cursor-pointer inline-flex">
                  <Upload size={14} /> {formData.image ? t('Cambiar foto') : t('Subir foto del repuesto')}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                   {t('Almacenada directamente en el servidor. Puedes reemplazarla o eliminarla cuando lo necesites.')} </p>
              </div>
            </div>
          </div>
          )}

          <div>
            <label className="label-field">{t('Nombre del Producto')}</label>
            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-field" placeholder={t('Ej. KIT ARRASTRE AKT 125')} />
          </div>

          {prodFormRules.sku?.visible !== false && (
          <div>
            <label className="label-field">{t('Código / SKU')} {prodFormRules.sku?.required ? '*' : t('(Opcional)')}</label>
            <input required={Boolean(prodFormRules.sku?.required)} value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} className="input-field font-mono-num" placeholder={t('SKU-001')} />
          </div>
          )}
          </div>
          )}

          {/* PASO 2: Precios y Stock */}
          {productStep === 1 && (
          <div className="space-y-4">
          <div>
            <label className="label-field">{t('Stock Inicial')}</label>
            <input type="text" inputMode="numeric" value={formData.current_stock === 0 ? '' : formData.current_stock} onChange={e => { const val = e.target.value.replace(/\D/g, ''); let num = Number(val); if (num > 100000) num = 100000; setFormData({ ...formData, current_stock: num }); }} className="input-field font-mono-num" placeholder="0" />
          </div>

          <div className={`grid grid-cols-1 ${hideCosts ? '' : 'sm:grid-cols-2'} gap-4`}>
            {!hideCosts && (
              <div>
                <label className="label-field">{t('Costo ($)')}</label>
                <input type="text" inputMode="numeric" value={!formData.cost_price ? '' : formData.cost_price.toLocaleString('es-CO')} onChange={e => { const val = e.target.value.replace(/\D/g, ''); let num = Number(val); if (num > 1000000000) num = 1000000000; setFormData({ ...formData, cost_price: num }); }} className="input-field font-mono-num" placeholder="0" />
              </div>
            )}
            <div>
              <label className="label-field">{t('Precio Sugerido de Venta ($)')}</label>
              <input type="text" inputMode="numeric" required value={!formData.selling_price ? '' : formData.selling_price.toLocaleString('es-CO')} onChange={e => { const val = e.target.value.replace(/\D/g, ''); let num = Number(val); if (num > 1000000000) num = 1000000000; setFormData({ ...formData, selling_price: num }); }} className="input-field font-mono-num" placeholder="0" />
            </div>
          </div>

          {priceLists.length > 1 && (
            <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-2.5">
              <div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                   {t('Precios fijos por Lista (Opcional)')} </div>
                <p className="text-[11px] text-slate-500">
                   {t('Si dejas un campo vacío, se calcula automáticamente con el % de descuento de la lista.')} </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {priceLists.filter((pl) => !pl.is_default).map((pl) => (
                  <div key={pl.id}>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      {pl.name} ({pl.discount_pct > 0 ? t('-{{v0}}% auto', { v0: pl.discount_pct }) : t('Manual')})
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={
                        formData.price_overrides?.[pl.id]
                          ? Number(formData.price_overrides[pl.id]).toLocaleString('es-CO')
                          : ''
                      }
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        const next = { ...(formData.price_overrides || {}) };
                        if (raw && Number(raw) > 0) next[pl.id] = Number(raw);
                        else delete next[pl.id];
                        setFormData({ ...formData, price_overrides: next });
                      }}
                      placeholder={t('Automático')}
                      className="input-field font-mono-num py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          </div>
          )}

          {/* PASO 3: Clasificación y Atributos */}
          {productStep === 2 && (
          <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-field">{t('Marca')}</label>
              <SearchableSelect
                value={formData.brand_id}
                onChange={v => setFormData({ ...formData, brand_id: v })}
                options={brands.map(b => ({ value: b.id, label: b.name }))}
                placeholder={t('Seleccionar marca...')}
                searchPlaceholder="Buscar marca..."
                allowClear={false}
                icon={<Tag size={14} />}
              />
            </div>
            <div>
              <label className="label-field">{t('Categoría')}</label>
              <SearchableSelect
                value={formData.category_id}
                onChange={v => setFormData({ ...formData, category_id: v })}
                options={categories.map(c => ({ value: c.id, label: c.name }))}
                placeholder={t('Seleccionar categoría...')}
                searchPlaceholder="Buscar categoría..."
                allowClear={false}
                icon={<FolderTree size={14} />}
              />
            </div>
          </div>

          {customFieldsSchema.length > 0 && (
            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
              <label className="label-field mb-0">{t('Atributos Personalizados de Industria')}</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customFieldsSchema.map((cf) => (
                  <div key={cf.key}>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">{cf.label}</label>
                    {cf.type === 'select' && cf.options && cf.options.length > 0 ? (
                      <select
                        value={formData.custom_attributes?.[cf.key] ?? ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            custom_attributes: { ...prev.custom_attributes, [cf.key]: e.target.value },
                          }))
                        }
                        className="input-field text-xs"
                      >
                        <option value="">{t('Seleccionar...')}</option>
                        {cf.options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={cf.type === 'number' ? 'number' : cf.type === 'date' ? 'date' : 'text'}
                        value={formData.custom_attributes?.[cf.key] ?? ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            custom_attributes: { ...prev.custom_attributes, [cf.key]: e.target.value },
                          }))
                        }
                        className="input-field text-xs"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!selectedProductId && userBusinesses.length > 0 && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <label className="label-field mb-0">
                   {t('Copiar a otros de mis negocios (Opcional)')} </label>
                <span className="text-[11px] font-mono-num text-slate-400">
                  {t('{{v0}} seleccionados', { v0: formData.extra_business_ids.length })}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                {userBusinesses.map(b => (
                  <label key={b.id} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/60 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.extra_business_ids.includes(b.id)}
                      onChange={e => {
                        if (e.target.checked) {
                          setFormData(prev => ({ ...prev, extra_business_ids: [...prev.extra_business_ids, b.id] }));
                        } else {
                          setFormData(prev => ({ ...prev, extra_business_ids: prev.extra_business_ids.filter(id => id !== b.id) }));
                        }
                      }}
                      className="rounded border-slate-300 dark:border-slate-600"
                    />
                    <span className="text-xs text-slate-700 dark:text-slate-200 font-medium truncate">{b.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          </div>
          )}
        </form>
      </SideDrawer>

      {/* Drawer: Incrementar Stock */}
      <SideDrawer
        open={showStockModal}
        onClose={() => setShowStockModal(false)}
        title={t('Incrementar Stock')}
        subtitle={t('Registra una entrada de inventario y actualiza costos o precio de venta')}
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button type="button" onClick={() => setShowStockModal(false)} className="btn-secondary">
               {t('Cancelar')} </button>
            <button
              type="button"
              onClick={async () => {
                if (stockToAdd <= 0) return toast.warning(t('Ingrese una cantidad válida'));
                try {
                  await apiClient.patch(`/products/${selectedProductId}/stock`, {
                    quantity: stockToAdd,
                    cost_price: costPriceToAdd,
                    selling_price: sellingPriceToAdd
                  });
                  toast.success(t('Stock actualizado'));
                  setShowStockModal(false);
                  fetchData();
                } catch (e) {
                  toast.error(t('Error al actualizar stock'));
                }
              }}
              className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition cursor-pointer"
            >
               {t('Guardar entrada')} </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label-field">{t('Cantidad a Ingresar')}</label>
            <input
              type="text"
              inputMode="numeric"
              value={stockToAdd === 0 ? '' : stockToAdd}
              onChange={e => {
                const val = e.target.value.replace(/\D/g, '');
                let num = Number(val);
                if (num > 1000000) num = 1000000;
                setStockToAdd(num);
              }}
              className="input-field text-lg text-center font-mono-num font-bold py-3"
              placeholder="0"
            />
          </div>
          <div className={`grid ${hideCosts ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
            {!hideCosts && (
              <div>
                <label className="label-field">{t('Nuevo Costo ($)')}</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={!costPriceToAdd ? '' : costPriceToAdd.toLocaleString('es-CO')}
                  onChange={e => { const val = e.target.value.replace(/\D/g, ''); let num = Number(val); if (num > 1000000000) num = 1000000000; setCostPriceToAdd(num); }}
                  className="input-field font-mono-num"
                />
              </div>
            )}
            <div>
              <label className="label-field">{t('Nuevo P. Venta ($)')}</label>
              <input
                type="text"
                inputMode="numeric"
                value={!sellingPriceToAdd ? '' : sellingPriceToAdd.toLocaleString('es-CO')}
                onChange={e => { const val = e.target.value.replace(/\D/g, ''); let num = Number(val); if (num > 1000000000) num = 1000000000; setSellingPriceToAdd(num); }}
                className="input-field font-mono-num"
              />
            </div>
          </div>
        </div>
      </SideDrawer>

      {/* Modal de Etiqueta de Código de Barras Térmica */}
      <BarcodeLabelModal
        open={!!barcodeProduct}
        onClose={() => setBarcodeProduct(null)}
        product={
          barcodeProduct
            ? {
                name: barcodeProduct.name,
                sku: barcodeProduct.sku,
                sale_price: barcodeProduct.selling_price,
              }
            : null
        }
        brandName={currentBusiness?.name || authUser?.tenant_config?.branding?.brand_name || '360PARTES'}
        logoUrl={currentBusiness?.logo || authUser?.tenant_config?.branding?.logo_url}
        settings={authUser?.tenant_config?.settings}
      />

      {/* Drawer: Historial de Stock */}
      <SideDrawer
        open={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title={t('Historial de Stock')}
        subtitle={t('{{v0}} movimiento{{v1}} registrados', { v0: stockHistory.length, v1: stockHistory.length === 1 ? '' : 's' })}
        size="md"
        footer={
          <div className="flex justify-end">
            <button type="button" onClick={() => setShowHistoryModal(false)} className="btn-secondary">
               {t('Cerrar')} </button>
          </div>
        }
      >
        <div className="space-y-2.5">
          {stockHistory.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-10">{t('No hay movimientos registrados.')}</p>
          ) : (
            stockHistory.map((mov, i) => (
              <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200/70 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className={`erp-badge border ${mov.movement_type.includes('ENTRADA') ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25' : 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'}`}>
                    {mov.movement_type}
                  </span>
                  <p className="text-[11px] font-mono-num text-slate-500 mt-1.5">{new Date(mov.created_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono-num font-bold text-slate-900 dark:text-white">
                    {mov.movement_type.includes('ENTRADA') ? '+' : '-'}{mov.quantity}
                  </p>
                  <p className="text-[11px] font-mono-num text-slate-500">{mov.previous_stock} → {mov.new_stock}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </SideDrawer>

      {/* Drawer: Confirmar eliminación */}
      <SideDrawer
        open={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title={t('Eliminar producto')}
        subtitle={t('Confirmación de acción permanente')}
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-secondary">
               {t('Cancelar')} </button>
            <button
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition cursor-pointer"
            >
               {t('Eliminar definitivamente')} </button>
          </div>
        }
      >
        <div className="flex items-start gap-3.5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
          <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Trash2 size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('¿Eliminar este producto del inventario?')}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
               {t('Esta acción es permanente y eliminará la referencia junto con sus lotes asociados.')} </p>
          </div>
        </div>
      </SideDrawer>

      <ExcelProductImportModal
        open={showExcelImport}
        onClose={() => setShowExcelImport(false)}
        onImported={fetchData}
      />
    </div>
  );
}

