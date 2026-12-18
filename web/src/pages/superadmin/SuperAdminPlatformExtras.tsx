import { useEffect, useState } from 'react';
import { Crown, Globe, Plus, Trash2, CheckCircle2, MapPin } from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';

export function SuperAdminPlansPanel({ owners }: { owners: Array<{ id: string; first_name: string; last_name: string; email: string }> }) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    name: '',
    description: '',
    price_monthly: 99000,
    currency: 'COP',
    max_businesses: 3,
    max_staff: 10,
    ai_monthly_limit: 500,
  });
  const [assignOwnerId, setAssignOwnerId] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/settings/plans');
      setPlans(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/settings/plans', {
        ...form,
        code: form.code.trim().toUpperCase(),
        enabled_modules: {
          dashboard: true,
          pos: true,
          inventory: true,
          availability: true,
          purchases_expenses: true,
          customers: true,
          suppliers: true,
          returns: true,
          online_payments: true,
          electronic_invoicing: true,
          geo_maps: true,
          ai_copilot: form.ai_monthly_limit > 0,
        },
        is_active: true,
      });
      toast.success(`Plan SaaS "${form.name}" creado.`);
      setForm({ code: '', name: '', description: '', price_monthly: 99000, currency: 'COP', max_businesses: 3, max_staff: 10, ai_monthly_limit: 500 });
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error creando plan.');
    }
  };

  const assignPlan = async (planId: string) => {
    if (!assignOwnerId) {
      toast.warning('Selecciona primero un dueño en el selector superior.');
      return;
    }
    try {
      await apiClient.post(`/settings/plans/${planId}/assign/${assignOwnerId}`);
      toast.success('Plan asignado al dueño correctamente.');
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error asignando plan.');
    }
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" /> Planes SaaS Reutilizables
          </h2>
          <p className="text-slate-500">Define planes (Starter, Pro, Enterprise) y asígnalos en 1 clic a cualquier dueño.</p>
        </div>
        <select
          value={assignOwnerId}
          onChange={(e) => setAssignOwnerId(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="">-- Dueño destino para asignar plan --</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.first_name} {o.last_name} ({o.email})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={createPlan} className="floating-container p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Nuevo Plan SaaS</h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Código (ej. PRO)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
            />
            <input
              required
              placeholder="Nombre (ej. Plan Pro)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <input
            placeholder="Descripción breve"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">Precio mensual</label>
              <input
                type="number"
                value={form.price_monthly}
                onChange={(e) => setForm({ ...form, price_monthly: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Moneda</label>
              <input
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Máx. Sedes</label>
              <input
                type="number"
                value={form.max_businesses}
                onChange={(e) => setForm({ ...form, max_businesses: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Máx. Encargados</label>
              <input
                type="number"
                value={form.max_staff}
                onChange={(e) => setForm({ ...form, max_staff: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Crear Plan
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {loading ? (
            <div className="p-6 text-slate-500">Cargando planes...</div>
          ) : plans.length === 0 ? (
            <div className="floating-container p-8 text-center text-slate-500 sm:col-span-2">
              Aún no has creado planes SaaS reutilizables.
            </div>
          ) : (
            plans.map((p) => (
              <div key={p.id} className="floating-container p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold">
                      {p.code}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiClient.delete(`/settings/plans/${p.id}`);
                        load();
                      }}
                      className="text-rose-500 p-1 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">{p.name}</h4>
                  <p className="text-slate-500 mt-0.5">{p.description}</p>
                  <p className="text-xl font-black text-sky-600 mt-2">
                    ${Number(p.price_monthly || 0).toLocaleString()} <span className="text-xs font-normal">{p.currency}/mes</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Hasta {p.max_businesses ?? '∞'} sedes · {p.max_staff ?? '∞'} encargados · {p.ai_monthly_limit ?? '∞'} consultas IA
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => assignPlan(p.id)}
                  className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Asignar al Dueño Seleccionado
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function SuperAdminGeoPanel() {
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedIso, setSelectedIso] = useState('CO');

  useEffect(() => {
    apiClient.get('/geo/countries').then((r) => setCountries(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    apiClient.get(`/geo/cities?country_iso2=${selectedIso}`).then((r) => setCities(r.data || [])).catch(() => {});
  }, [selectedIso]);

  return (
    <div className="space-y-4 text-xs">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Globe className="w-5 h-5 text-teal-500" /> Centralización Global de Países, Impuestos y Ciudades DANE
        </h2>
        <p className="text-slate-500">
          Defaults globales de moneda, zona horaria, impuesto (IVA/IGV/ITBIS) y autoridad fiscal por país.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 floating-container overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-[10px] uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-left">País</th>
                <th className="px-3 py-2.5 text-left">Moneda</th>
                <th className="px-3 py-2.5 text-left">Zona Horaria</th>
                <th className="px-3 py-2.5 text-left">Impuesto</th>
                <th className="px-3 py-2.5 text-left">Ente Fiscal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {countries.map((c) => (
                <tr
                  key={c.iso2}
                  onClick={() => setSelectedIso(c.iso2)}
                  className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                    selectedIso === c.iso2 ? 'bg-teal-50/50 dark:bg-teal-900/20' : ''
                  }`}
                >
                  <td className="px-3 py-2.5 font-semibold">
                    {c.name} ({c.iso2})
                  </td>
                  <td className="px-3 py-2.5 font-mono">
                    {c.default_currency} ({c.currency_symbol})
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">{c.default_timezone}</td>
                  <td className="px-3 py-2.5">
                    {c.default_tax_name} {c.default_tax_rate}%
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold text-teal-600">{c.fiscal_authority || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="floating-container p-4 space-y-2.5">
          <h4 className="font-bold text-sm flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-500" /> Ciudades / Municipios ({selectedIso}) · {cities.length}
          </h4>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {cities.length === 0 ? (
              <p className="text-slate-500 py-6 text-center">Sin municipios sembrados para {selectedIso}.</p>
            ) : (
              cities.map((ct) => (
                <div key={ct.code} className="py-2 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{ct.name}</div>
                    <div className="text-[10px] text-slate-500">{ct.region_name}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">DANE {ct.code}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
