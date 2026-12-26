import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { useAuthStore } from '../../store/authStore';
import { Plus, Edit, Trash2, Users, Search, MessageCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import TablePagination from '../../components/TablePagination';
import ColumnVisibilityMenu, { useColumnVisibility } from '../../components/ColumnVisibilityMenu';
import { buildWhatsAppUrl, DEFAULT_MESSAGE_TEMPLATES, renderMessageTemplate } from '../../utils/messageTemplates';
import { DEFAULT_PRICE_LISTS } from '../../utils/pricingEngine';
import { useTranslation } from 'react-i18next';

interface Customer {
  id: string;
  name: string;
  document_id?: string;
  phone?: string;
  email?: string;
  price_list_id?: string | null;
  custom_attributes?: Record<string, any> | null;
  is_active: boolean;
}

interface Business {
  id: string;
  name: string;
}

export default function Customers() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const authUser = useAuthStore((state) => state.user);
  const opSettings = authUser?.tenant_config?.settings;
  const branding = authUser?.tenant_config?.branding;
  const customerCustomFields = opSettings?.customer_custom_fields_schema || [];
  const priceLists =
    opSettings?.price_lists && opSettings.price_lists.length > 0
      ? opSettings.price_lists
      : DEFAULT_PRICE_LISTS;
  const priceListMap = new Map(priceLists.map((pl) => [pl.id, pl.name]));
  const tableCols = [
    { key: 'document_id', label: t('Documento') },
    { key: 'phone', label: t('Teléfono') },
    { key: 'email', label: t('Email') },
    { key: 'price_list', label: t('Lista de Precios') },
    ...customerCustomFields.map((cf) => ({ key: `cf_${cf.key}`, label: cf.label })),
  ];
  const { isVisible, toggleColumn, resetColumns } = useColumnVisibility('customers', tableCols);
  const [searchParams, setSearchParams] = useSearchParams();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>(() => searchParams.get('q') || '');
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('page') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });
  const itemsPerPage = 10;

  useEffect(() => {
    const next = new URLSearchParams();
    if (searchTerm.trim()) next.set('q', searchTerm.trim());
    if (currentPage > 1) next.set('page', String(currentPage));
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [searchTerm, currentPage, searchParams, setSearchParams]);

  const filteredCustomers = customers.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.document_id || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q)
    );
  });
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    document_id: string;
    phone: string;
    email: string;
    price_list_id: string;
    custom_attributes: Record<string, any>;
  }>({ name: '', document_id: '', phone: '', email: '', price_list_id: '', custom_attributes: {} });

  // Multi-business
  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [selectedBusinessIds, setSelectedBusinessIds] = useState<string[]>([]);

  const fetchCustomers = async () => {
    try {
      const { data } = await apiClient.get('/contacts/customers');
      setCustomers(data);
    } catch (error) {
      toast.error(t('Error al cargar clientes'));
    } finally {
      setLoading(false);
    }
  };

  const fetchBusinesses = async () => {
    try {
      const { data } = await apiClient.get('/businesses/');
      setAllBusinesses(data.map((b: any) => ({ id: b.business.id, name: b.business.name })));
    } catch (_) {}
  };

  useEffect(() => {
    if (currentBusiness) {
      fetchCustomers();
      fetchBusinesses();
    }
  }, [currentBusiness]);

  const openNewModal = () => {
    setFormData({ name: '', document_id: '', phone: '', email: '', price_list_id: '', custom_attributes: {} });
    setEditingId(null);
    setSelectedBusinessIds(currentBusiness ? [currentBusiness.id] : []);
    setShowModal(true);
  };

  const openWhatsAppContact = (c: Customer) => {
    const tpl =
      opSettings?.notifications?.message_templates?.whatsapp_debt_reminder ||
      DEFAULT_MESSAGE_TEMPLATES.whatsapp_debt_reminder;
    const msg = renderMessageTemplate(tpl, {
      cliente: c.name,
      empresa: branding?.brand_name || currentBusiness?.name || '360PARTES',
      sede: currentBusiness?.name || '',
      saldo: 'pendiente',
    });
    window.open(buildWhatsAppUrl(c.phone, msg), '_blank');
  };

  const toggleBusiness = (id: string) => {
    setSelectedBusinessIds(prev =>
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
  };

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiClient.put(`/contacts/customers/${editingId}`, formData);
        toast.success(t('Cliente actualizado'));
      } else {
        const additionalIds = selectedBusinessIds.filter(id => id !== currentBusiness?.id);
        await apiClient.post('/contacts/customers', {
          ...formData,
          additional_business_ids: additionalIds.length > 0 ? additionalIds : undefined,
        });
        toast.success(t('Cliente registrado en {{v0}} negocio(s)', { v0: selectedBusinessIds.length }));
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', document_id: '', phone: '', email: '', price_list_id: '', custom_attributes: {} });
      fetchCustomers();
    } catch (error) {
      toast.error(t('Error al guardar cliente'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/contacts/customers/${id}`);
      toast.success(t('Cliente eliminado'));
      fetchCustomers();
      setDeleteConfirmId(null);
    } catch (error) {
      toast.error(t('Error al eliminar cliente'));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <Users className="mr-3 text-blue-600" />  {t('Directorio de Clientes')} </h1>
        <div className="flex gap-2">
          <ExcelActions data={customers} filename="Clientes" />
          <button onClick={openNewModal} className="btn-primary">
            <Plus size={20} className="mr-2" />  {t('Nuevo Cliente')} </button>
        </div>
      </div>

      <div className="table-container overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-white/[0.015]">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t('Buscar cliente, documento o teléfono...')}
              className="input-field pl-9 py-1.5 text-xs"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <ColumnVisibilityMenu
              columns={tableCols}
              isVisible={isVisible}
              onToggle={toggleColumn}
              onReset={resetColumns}
            />
            <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
              {t('{{v0}} clientes', { v0: filteredCustomers.length })}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="px-6 py-3.5">{t('Nombre')}</th>
              {isVisible('document_id') && <th className="px-6 py-3.5">{t('Documento')}</th>}
              {isVisible('phone') && <th className="px-6 py-3.5">{t('Teléfono')}</th>}
              {isVisible('email') && <th className="px-6 py-3.5">{t('Email')}</th>}
              {isVisible('price_list') && <th className="px-6 py-3.5">{t('Tarifa')}</th>}
              {customerCustomFields.map((cf) =>
                isVisible(`cf_${cf.key}`) ? (
                  <th key={cf.key} className="px-6 py-3.5">{cf.label}</th>
                ) : null
              )}
              <th className="px-6 py-3.5 text-right">{t('Acciones')}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={12} className="px-6 py-8 text-center text-sm text-slate-400">{t('Cargando...')}</td></tr>
            ) : filteredCustomers.length === 0 ? (
              <tr><td colSpan={12} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t('No hay clientes registrados')}</td></tr>
            ) : (
              filteredCustomers.slice(indexOfFirstItem, indexOfLastItem).map(c => (
                <tr key={c.id}>
                  <td className="px-6 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100">{c.name}</td>
                  {isVisible('document_id') && <td className="px-6 py-3.5 text-xs font-mono-num text-slate-500 dark:text-slate-400">{c.document_id || '—'}</td>}
                  {isVisible('phone') && <td className="px-6 py-3.5 text-xs font-mono-num text-slate-500 dark:text-slate-400">{c.phone || '—'}</td>}
                  {isVisible('email') && <td className="px-6 py-3.5 text-sm text-slate-500 dark:text-slate-400">{c.email || '—'}</td>}
                  {isVisible('price_list') && (
                    <td className="px-6 py-3.5 text-xs">
                      {c.price_list_id && priceListMap.has(c.price_list_id) ? (
                        <span className="erp-badge bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25">
                          {priceListMap.get(c.price_list_id)}
                        </span>
                      ) : (
                        <span className="text-slate-400">{t('Default')}</span>
                      )}
                    </td>
                  )}
                  {customerCustomFields.map((cf) =>
                    isVisible(`cf_${cf.key}`) ? (
                      <td key={cf.key} className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {c.custom_attributes?.[cf.key] ?? '—'}
                      </td>
                    ) : null
                  )}
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      {c.phone && (
                        <button
                          onClick={() => openWhatsAppContact(c)}
                          className="p-2 rounded-lg text-emerald-500 hover:bg-emerald-500/10 transition cursor-pointer"
                          title={t('Enviar mensaje por WhatsApp')}
                        >
                          <MessageCircle size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setFormData({
                            name: c.name,
                            document_id: c.document_id || '',
                            phone: c.phone || '',
                            email: c.email || '',
                            price_list_id: c.price_list_id || '',
                            custom_attributes: c.custom_attributes || {},
                          });
                          setEditingId(c.id);
                          setSelectedBusinessIds([]);
                          setShowModal(true);
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-500/10 transition cursor-pointer"
                        title={t('Editar')}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(c.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                        title={t('Eliminar')}
                      >
                        <Trash2 size={16} />
                      </button>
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
          totalItems={filteredCustomers.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Drawer Crear / Editar Cliente */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? t('Editar Cliente') : t('Nuevo Cliente')}
        subtitle={editingId ? t('Actualiza los datos de contacto del cliente') : t('Registra un cliente para facturación')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="customer-form" className="btn-primary">{t('Guardar')}</button>
          </div>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">{t('Nombre Completo')}</label>
            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">{t('Documento / RUT')}</label>
            <input value={formData.document_id} onChange={e => setFormData({ ...formData, document_id: e.target.value })} className="input-field font-mono-num" />
          </div>
          <div>
            <label className="label-field">{t('Teléfono')}</label>
            <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="input-field font-mono-num" />
          </div>
          <div>
            <label className="label-field">{t('Correo Electrónico')}</label>
            <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">{t('Lista de Precios Asignada (POS)')}</label>
            <select
              value={formData.price_list_id}
              onChange={e => setFormData({ ...formData, price_list_id: e.target.value })}
              className="input-field"
            >
              <option value="">{t('Tarifa por defecto del negocio')}</option>
              {priceLists.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name} {pl.discount_pct > 0 ? `(-${pl.discount_pct}%)` : ''}
                </option>
              ))}
            </select>
          </div>

          {customerCustomFields.length > 0 && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                 {t('Campos personalizados de cliente')} </div>
              {customerCustomFields.map((cf) => (
                <div key={cf.key}>
                  <label className="label-field">{cf.label}</label>
                  <input
                    type={cf.type === 'number' ? 'number' : cf.type === 'date' ? 'date' : 'text'}
                    value={formData.custom_attributes?.[cf.key] ?? ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        custom_attributes: {
                          ...(formData.custom_attributes || {}),
                          [cf.key]: e.target.value,
                        },
                      })
                    }
                    className="input-field"
                  />
                </div>
              ))}
            </div>
          )}

          {!editingId && allBusinesses.length > 1 && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <label className="label-field mb-2">{t('Añadir también a estos negocios')}</label>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto bg-slate-50 dark:bg-slate-900/60">
                {allBusinesses.map(b => (
                  <label key={b.id} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBusinessIds.includes(b.id)}
                      onChange={() => toggleBusiness(b.id)}
                      disabled={b.id === currentBusiness?.id}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600"
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      {b.name}
                      {b.id === currentBusiness?.id && (
                        <span className="ml-2 text-xs text-slate-400 font-normal">{t('(actual)')}</span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </form>
      </SideDrawer>

      {/* Drawer Confirmar Eliminación */}
      <SideDrawer
        open={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title={t('Eliminar cliente')}
        subtitle={t('Confirmación de acción permanente')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-secondary">{t('Cancelar')}</button>
            <button
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition cursor-pointer"
            >
               {t('Eliminar')} </button>
          </div>
        }
      >
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
          <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Trash2 size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('¿Eliminar cliente?')}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t('Esta acción es permanente y no se puede deshacer.')}</p>
          </div>
        </div>
      </SideDrawer>
    </div>
  );
}
