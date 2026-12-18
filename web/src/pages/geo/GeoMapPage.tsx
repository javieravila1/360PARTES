import { useEffect, useState } from 'react';
import { MapPin, Search, Crosshair, Package, Navigation } from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { formatMoney } from '../../utils/formatting';
import BranchMapPicker, { type MapMarkerItem } from '../../components/BranchMapPicker';

export default function GeoMapPage() {
  const settings = useAuthStore((s) => s.user?.tenant_config?.settings);
  const [branches, setBranches] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 4.711, lng: -74.0721 });
  const [radiusKm, setRadiusKm] = useState(50);
  const [nearbyResults, setNearbyResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    apiClient
      .get('/geo/businesses-map')
      .then((res) => setBranches(res.data || []))
      .catch(() => {});
  }, []);

  const markers: MapMarkerItem[] = branches
    .filter((b) => b.latitude != null && b.longitude != null)
    .map((b) => ({
      id: b.id,
      name: b.name,
      lat: Number(b.latitude),
      lng: Number(b.longitude),
      subtitle: b.formatted_address || b.address || b.country_iso2,
      badge: b.currency || 'COP',
    }));

  const searchNearbyStock = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSearching(true);
    try {
      const { data } = await apiClient.get('/geo/nearby-stock', {
        params: {
          lat: coords.lat,
          lng: coords.lng,
          q: query.trim() || undefined,
          radius_km: radiusKm,
        },
      });
      setNearbyResults(data || []);
    } catch {
      toast.error('No se pudo consultar stock cercano.');
    } finally {
      setSearching(false);
    }
  };

  const useGps = () => {
    if (!navigator.geolocation) {
      toast.warning('Tu navegador no soporta geolocalización.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        toast.success('Ubicación GPS actualizada.');
      },
      () => toast.error('No se obtuvo permiso de ubicación GPS.')
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-teal-500" /> Mapa de Sedes y Stock por Cercanía
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Georreferenciación en OpenStreetMap (Leaflet) con cálculo de distancia Haversine entre sedes y clientes.
          </p>
        </div>
        <button
          type="button"
          onClick={useGps}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Crosshair className="w-4 h-4 text-teal-500" /> Usar mi GPS
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 floating-container p-4">
          <BranchMapPicker
            interactive={false}
            markers={markers}
            latitude={coords.lat}
            longitude={coords.lng}
            height="430px"
          />
          <p className="text-[11px] text-slate-500 mt-2">
            Mostrando {markers.length} sede(s) geolocalizadas de {branches.length} totales. Puedes ubicar cada sede en <strong>Configuración → Parametrización → Ubicación de Sede</strong>.
          </p>
        </div>

        <div className="floating-container p-4 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Navigation className="w-4 h-4 text-sky-500" /> Buscar Stock Más Cercano
          </h3>
          <form onSubmit={searchNearbyStock} className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Producto, SKU o código..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                step="0.0001"
                value={coords.lat}
                onChange={(e) => setCoords({ ...coords, lat: Number(e.target.value) })}
                placeholder="Lat"
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="number"
                step="0.0001"
                value={coords.lng}
                onChange={(e) => setCoords({ ...coords, lng: Number(e.target.value) })}
                placeholder="Lng"
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="number"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                placeholder="Radio km"
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold"
            >
              {searching ? 'Calculando distancias...' : 'Buscar Stock Cercano'}
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {nearbyResults.length === 0 ? (
              <p className="text-slate-500 text-center py-6">
                Ingresa un producto y presiona buscar para ordenar sedes por cercanía (km).
              </p>
            ) : (
              nearbyResults.map((item, idx) => (
                <div
                  key={`${item.product_id}-${idx}`}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-sky-500" /> {item.product_name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.business_name} · Stock: <strong>{item.current_stock}</strong>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-teal-600">{Number(item.distance_km).toFixed(1)} km</div>
                    <div className="text-[11px] font-semibold">
                      {formatMoney(item.selling_price, settings)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
