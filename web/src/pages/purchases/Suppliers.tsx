import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { Plus, Edit, Trash2, Truck, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import TablePagination from '../../components/TablePagination';
import { useTranslation } from 'react-i18next';

interface BusinessResponse {
  business: { id: string; name: string };
  role: string;
}

interface Supplier {
  id: string;
  company_name: string;
  document_id?: string;
  contact_person?: string;
  phone?: string;
  is_active: boolean;
}

export default function Suppliers() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const [searchParams, setSearchParams] = useSearchParams();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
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

  const filteredSuppliers = suppliers.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      s.company_name.toLowerCase().includes(q) ||
      (s.document_id || '').toLowerCase().includes(q) ||
      (s.contact_person || '').toLowerCase().includes(q) ||
      (s.phone || '').toLowerCase().includes(q)
    );
  });
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredSuppliers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ company_name: '', document_id: '', contact_person: '', phone: '' });
  
  const [userBusinesses, setUserBusinesses] = useState<BusinessResponse[]>([]);
  const [selectedExtraBusinesses, setSelectedExtraBusinesses] = useState<string[]>([]);

  const fetchBusinesses = async () => {
    try {
      const { data } = await apiClient.get('/businesses/');
      setUserBusinesses(data);
    } catch (error) {
      console.error('Error fetching businesses');
    }
  };

  const fetchSuppliers = async () => {
    try {
      const { data } = await apiClient.get('/contacts/suppliers');
      setSuppliers(data);
    } catch (error) {
      toast.error(t('Error al cargar proveedores'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness) {
      fetchSuppliers();
    }
    fetchBusinesses();
  }, [currentBusiness]);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiClient.put(`/contacts/suppliers/${editingId}`, formData);
        toast.success(t('Proveedor actualizado'));
      } else {
        await apiClient.post('/contacts/suppliers', {
          ...formData,
          additional_business_ids: selectedExtraBusinesses
        });
        toast.success(t('Proveedor registrado'));
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ company_name: '', document_id: '', contact_person: '', phone: '' });
      setSelectedExtraBusinesses([]);
      fetchSuppliers();
    } catch (error) {
      toast.error(t('Error al guardar proveedor'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/contacts/suppliers/${id}`);
      toast.success(t('Proveedor eliminado'));
      fetchSuppliers();
      setDeleteConfirmId(null);
    } catch (error) {
      toast.error(t('Error al eliminar proveedor'));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <Truck className="mr-3 text-indigo-600" />  {t('Directorio de Proveedores')} </h1>
        <div className="flex gap-2">
          <ExcelActions data={suppliers} filename="Proveedores" />
          <button 
            onClick={() => {
              setFormData({ company_name: '', document_id: '', contact_person: '', phone: '' });
              setSelectedExtraBusinesses([]);
              setEditingId(null);
              setShowModal(true);
            }}
            className="btn-primary"
          >
            <Plus size={18} />  {t('Nuevo Proveedor')} </button>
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
              placeholder={t('Buscar proveedor, NIT o contacto...')}
              className="input-field pl-9 py-1.5 text-xs"
            />
          </div>
          <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
            {t('{{v0}} proveedores', { v0: filteredSuppliers.length })}</span>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="px-6 py-3.5">{t('Empresa')}</th>
              <th className="px-6 py-3.5">{t('NIT / RUT')}</th>
              <th className="px-6 py-3.5">{t('Contacto')}</th>
              <th className="px-6 py-3.5">{t('Teléfono')}</th>
              <th className="px-6 py-3.5 text-right">{t('Acciones')}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">{t('Cargando...')}</td></tr>
            ) : filteredSuppliers.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t('No hay proveedores registrados')}</td></tr>
            ) : (
              currentItems.map(s => (
                <tr key={s.id}>
                  <td className="px-6 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100">{s.company_name}</td>
                  <td className="px-6 py-3.5 text-xs font-mono-num text-slate-500 dark:text-slate-400">{s.document_id || '—'}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-500 dark:text-slate-400">{s.contact_person || '—'}</td>
                  <td className="px-6 py-3.5 text-xs font-mono-num text-slate-500 dark:text-slate-400">{s.phone || '—'}</td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => {
                          setFormData({
                            company_name: s.company_name,
                            document_id: s.document_id || '',
                            contact_person: s.contact_person || '',
                            phone: s.phone || '',
                          });
                          setEditingId(s.id);
                          setShowModal(true);
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-500/10 transition cursor-pointer"
                        title={t('Editar')}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(s.id)}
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
          totalItems={filteredSuppliers.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />

      </div>

      {/* Drawer Crear / Editar Proveedor */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? t('Editar Proveedor') : t('Nuevo Proveedor')}
        subtitle={editingId ? t('Actualiza la información del proveedor') : t('Registra un proveedor para tus compras y créditos')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="supplier-form" className="btn-primary">{t('Guardar')}</button>
          </div>
        }
      >
        <form id="supplier-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">{t('Nombre de la Empresa')}</label>
            <input required value={formData.company_name} onChange={e => setFormData({ ...formData, company_name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">{t('NIT / Documento')}</label>
            <input value={formData.document_id} onChange={e => setFormData({ ...formData, document_id: e.target.value })} className="input-field font-mono-num" />
          </div>
          <div>
            <label className="label-field">{t('Persona de Contacto')}</label>
            <input value={formData.contact_person} onChange={e => setFormData({ ...formData, contact_person: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">{t('Teléfono')}</label>
            <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="input-field font-mono-num" />
          </div>

          {!editingId && userBusinesses.length > 1 && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <label className="label-field mb-2">{t('También agregar a los siguientes negocios')}</label>
              <div className="space-y-1.5 max-h-56 overflow-y-auto bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                {userBusinesses
                  .filter(b => b.business.id !== currentBusiness?.id)
                  .map(b => (
                    <label key={b.business.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 dark:border-slate-600"
                        checked={selectedExtraBusinesses.includes(b.business.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedExtraBusinesses([...selectedExtraBusinesses, b.business.id]);
                          } else {
                            setSelectedExtraBusinesses(selectedExtraBusinesses.filter(id => id !== b.business.id));
                          }
                        }}
                      />
                      <span>{b.business.name}</span>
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
        title={t('Eliminar proveedor')}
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
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('¿Eliminar proveedor?')}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t('Esta acción es permanente y no se puede deshacer.')}</p>
          </div>
        </div>
      </SideDrawer>
    </div>
  );
}
