import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { Plus, Edit, Trash2, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';

interface Customer {
  id: string;
  name: string;
  document_id?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
}

interface Business {
  id: string;
  name: string;
}

export default function Customers() {
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(customers.length / itemsPerPage);

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', document_id: '', phone: '', email: '' });

  // Multi-business
  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [selectedBusinessIds, setSelectedBusinessIds] = useState<string[]>([]);

  const fetchCustomers = async () => {
    try {
      const { data } = await apiClient.get('/contacts/customers');
      setCustomers(data);
    } catch (error) {
      toast.error('Error al cargar clientes');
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
    setFormData({ name: '', document_id: '', phone: '', email: '' });
    setEditingId(null);
    setSelectedBusinessIds(currentBusiness ? [currentBusiness.id] : []);
    setShowModal(true);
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
        toast.success('Cliente actualizado');
      } else {
        const additionalIds = selectedBusinessIds.filter(id => id !== currentBusiness?.id);
        await apiClient.post('/contacts/customers', {
          ...formData,
          additional_business_ids: additionalIds.length > 0 ? additionalIds : undefined,
        });
        toast.success(`Cliente registrado en ${selectedBusinessIds.length} negocio(s)`);
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', document_id: '', phone: '', email: '' });
      fetchCustomers();
    } catch (error) {
      toast.error('Error al guardar cliente');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/contacts/customers/${id}`);
      toast.success('Cliente eliminado');
      fetchCustomers();
      setDeleteConfirmId(null);
    } catch (error) {
      toast.error('Error al eliminar cliente');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <Users className="mr-3 text-blue-600" /> Directorio de Clientes
        </h1>
        <div className="flex gap-2">
          <ExcelActions data={customers} filename="Clientes" />
          <button onClick={openNewModal} className="btn-primary">
            <Plus size={20} className="mr-2" /> Nuevo Cliente
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700 backdrop-blur-sm">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Documento</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Teléfono</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-4 text-center">Cargando...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-4 text-center text-slate-500 dark:text-slate-400">No hay clientes registrados</td></tr>
            ) : (
              customers.slice(indexOfFirstItem, indexOfLastItem).map(c => (
                <tr key={c.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-100">{c.name}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{c.document_id || '-'}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{c.phone || '-'}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{c.email || '-'}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => {
                        setFormData({ name: c.name, document_id: c.document_id || '', phone: c.phone || '', email: c.email || '' });
                        setEditingId(c.id);
                        setSelectedBusinessIds([]);
                        setShowModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800 mr-3"
                    >
                      <Edit size={18} />
                    </button>
                    <button onClick={() => setDeleteConfirmId(c.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 rounded-b-xl">
            <span className="text-sm text-slate-600 dark:text-slate-300 font-medium">Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, customers.length)} de {customers.length}</span>
            <div className="flex space-x-2">
              <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-all shadow-sm">Anterior</button>
              <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-all shadow-sm">Siguiente</button>
            </div>
          </div>
        )}
      </div>

      {/* Drawer Crear / Editar Cliente */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Editar Cliente' : 'Nuevo Cliente'}
        subtitle={editingId ? 'Actualiza los datos de contacto del cliente' : 'Registra un cliente para facturación'}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" form="customer-form" className="btn-primary">Guardar</button>
          </div>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Nombre Completo</label>
            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">Documento / RUT</label>
            <input value={formData.document_id} onChange={e => setFormData({ ...formData, document_id: e.target.value })} className="input-field font-mono-num" />
          </div>
          <div>
            <label className="label-field">Teléfono</label>
            <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="input-field font-mono-num" />
          </div>
          <div>
            <label className="label-field">Correo Electrónico</label>
            <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="input-field" />
          </div>

          {!editingId && allBusinesses.length > 1 && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <label className="label-field mb-2">Añadir también a estos negocios</label>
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
                        <span className="ml-2 text-xs text-slate-400 font-normal">(actual)</span>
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
        title="Eliminar cliente"
        subtitle="Confirmación de acción permanente"
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-secondary">Cancelar</button>
            <button
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        }
      >
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
          <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Trash2 size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">¿Eliminar cliente?</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Esta acción es permanente y no se puede deshacer.</p>
          </div>
        </div>
      </SideDrawer>
    </div>
  );
}
