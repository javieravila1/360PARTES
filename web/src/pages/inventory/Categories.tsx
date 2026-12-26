import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import TablePagination from '../../components/TablePagination';
import { useTranslation } from 'react-i18next';

interface Category {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
}

export default function Categories() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredCategories = categories.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q);
  });
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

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

  const fetchCategories = async () => {
    try {
      const { data } = await apiClient.get('/categories/');
      setCategories(data);
    } catch (error) {
      toast.error(t('Error al cargar categorías'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness) {
      fetchCategories();
    }
  }, [currentBusiness]);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiClient.put(`/categories/${editingId}`, { name: formData.name, description: formData.description });
        toast.success(t('Categoría actualizada exitosamente'));
      } else {
        const bids = selectedBusinesses.length > 0 ? selectedBusinesses : [currentBusiness?.id];
        await Promise.all(
          bids.map(bid => apiClient.post('/categories/', formData, { headers: { 'x-business-id': bid } }))
        );
        toast.success(t('Categoría creada exitosamente'));
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', description: '' });
      fetchCategories();
    } catch (error) {
      toast.error(t('Error al guardar categoría'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/categories/${id}`);
      toast.success(t('Categoría eliminada'));
      fetchCategories();
      setDeleteConfirmId(null);
    } catch (error) {
      toast.error(t('Error al eliminar categoría'));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('Categorías')}</h1>
        <div className="flex gap-2">
          <ExcelActions data={categories} filename="Categorias" />
          <button 
            onClick={() => {
              setFormData({ name: '', description: '' });
              setEditingId(null);
              setSelectedBusinesses(currentBusiness ? [currentBusiness.id] : []);
              setShowModal(true);
            }}
            className="btn-primary"
          >
            <Plus size={20} className="mr-2" />  {t('Nueva Categoría')} </button>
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
              placeholder={t('Buscar categoría...')}
              className="input-field pl-9 py-1.5 text-xs"
            />
          </div>
          <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
            {t('{{v0}} registros', { v0: filteredCategories.length })}</span>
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
            ) : filteredCategories.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t('No hay categorías registradas')}</td></tr>
            ) : (
              currentItems.map(category => (
                <tr key={category.id}>
                  <td className="px-6 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100">{category.name}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-500 dark:text-slate-400">{category.description || '—'}</td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${category.is_active ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25' : 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${category.is_active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      {category.is_active ? t('Activo') : t('Inactivo')}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => {
                          setFormData({ name: category.name, description: category.description || '' });
                          setEditingId(category.id);
                          setShowModal(true);
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-500/10 transition cursor-pointer"
                        title={t('Editar')}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(category.id)}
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
          totalItems={filteredCategories.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Drawer Crear / Editar Categoría */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? t('Editar Categoría') : t('Nueva Categoría')}
        subtitle={editingId ? t('Actualiza el nombre o descripción de la categoría') : t('Registra una categoría en uno o varios negocios')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="category-form" className="btn-primary">{t('Guardar')}</button>
          </div>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">{t('Nombre')}</label>
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder={t('Ej. PISTONES, FRENOS, VÁLVULAS')}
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
        title={t('Eliminar categoría')}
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
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('¿Eliminar categoría?')}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t('Esta acción es permanente y no se puede deshacer.')}</p>
          </div>
        </div>
      </SideDrawer>
    </div>
  );
}
