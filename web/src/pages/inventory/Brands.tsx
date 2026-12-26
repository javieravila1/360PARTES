import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import TablePagination from '../../components/TablePagination';
import { useTranslation } from 'react-i18next';

interface Brand {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
}

export default function Brands() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredBrands = brands.filter((b) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return b.name.toLowerCase().includes(q) || (b.description || '').toLowerCase().includes(q);
  });
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBrands.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBrands.length / itemsPerPage);

  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  
  const [allBusinesses, setAllBusinesses] = useState<{id: string, name: string}[]>([]);
  const [selectedBusinesses, setSelectedBusinesses] = useState<string[]>([]);

  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        const { data } = await apiClient.get('/businesses/');
        setAllBusinesses(data.map((d: any) => d.business));
      } catch (error) {
        console.error(error);
      }
    };
    fetchBusinesses();
  }, []);

  const fetchBrands = async () => {
    try {
      const { data } = await apiClient.get('/brands/');
      setBrands(data);
    } catch (error) {
      toast.error(t('Error al cargar marcas'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness) {
      fetchBrands();
    }
  }, [currentBusiness]);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiClient.put(`/brands/${editingId}`, { name: formData.name, description: formData.description });
        toast.success(t('Marca actualizada exitosamente'));
      } else {
        const bids = selectedBusinesses.length > 0 ? selectedBusinesses : [currentBusiness?.id];
        await Promise.all(
          bids.map(bid => apiClient.post('/brands/', formData, { headers: { 'x-business-id': bid } }))
        );
        toast.success(t('Marca creada exitosamente'));
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', description: '' });
      fetchBrands();
    } catch (error) {
      toast.error(t('Error al guardar marca'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/brands/${id}`);
      toast.success(t('Marca eliminada'));
      fetchBrands();
      setDeleteConfirmId(null);
    } catch (error) {
      toast.error(t('Error al eliminar marca'));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('Marcas')}</h1>
        <div className="flex gap-2">
          <ExcelActions data={brands} filename="Marcas" />
          <button 
            onClick={() => {
              setFormData({ name: '', description: '' });
              setEditingId(null);
              setSelectedBusinesses(currentBusiness ? [currentBusiness.id] : []);
              setShowModal(true);
            }}
            className="btn-primary"
          >
            <Plus size={20} className="mr-2" />  {t('Nueva Marca')} </button>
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
              placeholder={t('Buscar marca...')}
              className="input-field pl-9 py-1.5 text-xs"
            />
          </div>
          <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
            {t('{{v0}} registros', { v0: filteredBrands.length })}</span>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="px-6 py-3.5">{t('Nombre')}</th>
              <th className="px-6 py-3.5">{t('Descripción')}</th>
              <th className="px-6 py-3.5">{t('Estado')}</th>
              <th className="px-6 py-3.5 text-right">{t('Acciones')}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-400">{t('Cargando...')}</td></tr>
            ) : filteredBrands.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t('No hay marcas registradas')}</td></tr>
            ) : (
              currentItems.map(brand => (
                <tr key={brand.id}>
                  <td className="px-6 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100">{brand.name}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-500 dark:text-slate-400">{brand.description || '—'}</td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${brand.is_active ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25' : 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${brand.is_active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      {brand.is_active ? t('Activo') : t('Inactivo')}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => {
                          setFormData({ name: brand.name, description: brand.description || '' });
                          setEditingId(brand.id);
                          setShowModal(true);
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-500/10 transition cursor-pointer"
                        title={t('Editar')}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(brand.id)}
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
          totalItems={filteredBrands.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Drawer Crear / Editar Marca */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? t('Editar Marca') : t('Nueva Marca')}
        subtitle={editingId ? t('Actualiza el nombre o descripción de la marca') : t('Registra una marca en uno o varios negocios')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="brand-form" className="btn-primary">{t('Guardar')}</button>
          </div>
        }
      >
        <form id="brand-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">{t('Nombre')}</label>
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder={t('Ej. HONDA, AKT, YAMAHA')}
            />
          </div>
          <div>
            <label className="label-field">{t('Descripción')}</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field"
              placeholder={t('Descripción opcional')}
            />
          </div>
          {!editingId && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <label className="label-field mb-2">{t('Añadir a negocios')}</label>
              <div className="space-y-1.5 max-h-56 overflow-y-auto p-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800">
                {allBusinesses.map(b => (
                  <label key={b.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBusinesses.includes(b.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedBusinesses([...selectedBusinesses, b.id]);
                        else setSelectedBusinesses(selectedBusinesses.filter(id => id !== b.id));
                      }}
                      className="rounded border-slate-300 dark:border-slate-600"
                    />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{b.name}</span>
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
        title={t('Eliminar marca')}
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
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('¿Eliminar marca?')}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t('Esta acción es permanente y no se puede deshacer.')}</p>
          </div>
        </div>
      </SideDrawer>
    </div>
  );
}
