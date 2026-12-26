import { useEffect, useState } from 'react';
import { MapPin, Search, Crosshair, Package, Navigation, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { formatMoney } from '../../utils/formatting';
import BranchMapPicker, { type MapMarkerItem } from '../../components/BranchMapPicker';
import { useTranslation } from 'react-i18next';

export default function GeoMapPage() {
  const { t } = useTranslation();
  const settings = useAuthStore((s) => s.user?.tenant_config?.settings);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const setCurrentBusiness = useBusinessStore((s) => s.setCurrentBusiness);

  const [branches, setBranches] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 4.711, lng: -74.0721 });
  const [locationLabel, setLocationLabel] = useState<string>('');
  const [radiusKm, setRadiusKm] = useState(50);
  const [nearbyResults, setNearbyResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [savingBranch, setSavingBranch] = useState(false);

  const loadBranches = async () => {
    try {
      const res = await apiClient.get('/geo/businesses-map');
      setBranches(res.data || []);
    } catch {
      // ignore
    }
  };

  const detectRealLocation = async (silent = false) => {
    setLocating(true);
    const applyIpFallback = async () => {
      try {
        const { data } = await apiClient.get('/geo/my-location');
        if (data?.latitude != null && data?.longitude != null) {
          setCoords({ lat: Number(data.latitude), lng: Number(data.longitude) });
          setLocationLabel(data.city ? `${data.city} (${t('ubicación aproximada por red')})` : t('Ubicación aproximada por red'));
          if (!silent) {
            toast.info(
              data.city
                ? t('Ubicación detectada por red: {{v0}}. Puedes afinar el pin haciendo clic en el mapa.', { v0: data.city })
                : t('Ubicación aproximada detectada. Puedes hacer clic en el mapa para ajustar el pin.')
            );
          }
        }
      } catch {
        if (!silent) toast.error(t('No se pudo obtener la ubicación.'));
      } finally {
        setLocating(false);
      }
    };

    if (!navigator.geolocation) {
      await applyIpFallback();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocationLabel('Ubicación GPS del dispositivo');
        setLocating(false);
        if (!silent) toast.success(t('Ubicación GPS real detectada.'));
      },
      () => {
        applyIpFallback();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    loadBranches();
    detectRealLocation(true);
  }, []);

  const markers: MapMarkerItem[] = branches
    .filter((b) => b.latitude != null && b.longitude != null)
    .map((b) => ({
      id: b.id,
      name: b.name,
      lat: Number(b.latitude),
      lng: Number(b.longitude),
      subtitle: b.formatted_address || b.address || b.country_iso2,
      badge: t('{{v0}} productos · {{v1}}', { v0: b.products_count ?? 0, v1: b.currency || 'COP' }),
    }));

  const searchNearbyStock = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) {
      toast.warning(t('Escribe el nombre o SKU de un producto para buscar stock cercano.'));
      return;
    }
    setSearching(true);
    try {
      const { data } = await apiClient.get('/geo/nearby-stock', {
        params: {
          lat: coords.lat,
          lng: coords.lng,
          q: query.trim(),
          max_km: radiusKm,
        },
      });
      setNearbyResults(data || []);
      if ((data || []).length === 0) {
        toast.info(t('No se encontró stock geolocalizado en ese radio.'));
      }
    } catch {
      toast.error(t('No se pudo consultar stock cercano.'));
    } finally {
      setSearching(false);
    }
  };

  const saveLocationForCurrentBranch = async () => {
    if (!currentBusiness?.id) return;
    setSavingBranch(true);
    try {
      const { data } = await apiClient.put(`/geo/businesses/${currentBusiness.id}/location`, {
        latitude: coords.lat,
        longitude: coords.lng,
        formatted_address: locationLabel && !locationLabel.includes('GPS') ? locationLabel : undefined,
      });
      setCurrentBusiness({ ...currentBusiness, latitude: data.latitude, longitude: data.longitude });
      toast.success(t('Ubicación guardada para la sede "{{v0}}".', { v0: currentBusiness.name }));
      await loadBranches();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo guardar la ubicación en la sede.'));
    } finally {
      setSavingBranch(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-teal-500" />  {t('Mapa de Sedes y Stock por Cercanía')} </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
             {t('Georreferenciación en OpenStreetMap (Leaflet) · Haz clic en el mapa o usa tu GPS real para fijar coordenadas.')} </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={locating}
            onClick={() => detectRealLocation(false)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Crosshair className={`w-4 h-4 text-teal-500 ${locating ? 'animate-spin' : ''}`} />{' '}
            {locating ? t('Ubicando...') : t('Usar mi GPS')}
          </button>
          {currentBusiness && (
            <button
              type="button"
              disabled={savingBranch}
              onClick={saveLocationForCurrentBranch}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow"
            >
              <Save className="w-4 h-4" />{' '}
              {savingBranch ? t('Guardando...') : t('Guardar ubicación en {{v0}}', { v0: currentBusiness.name })}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 floating-container p-4 space-y-2">
          <BranchMapPicker
            interactive
            markers={markers}
            latitude={coords.lat}
            longitude={coords.lng}
            height="430px"
            onSelectLocation={(lat, lng, addr) => {
              setCoords({ lat, lng });
              if (addr) setLocationLabel(addr);
            }}
          />
          <p className="text-[11px] text-slate-500">
             {t('Mostrando')} <strong>{markers.length}</strong>  {t('sede(s) geolocalizadas de')} <strong>{branches.length}</strong>  {t('totales.')} {locationLabel ? t('· Punto actual: {{v0}}', { v0: locationLabel }) : ''}
          </p>
        </div>

        <div className="floating-container p-4 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Navigation className="w-4 h-4 text-sky-500" />  {t('Buscar Stock Más Cercano')} </h3>
          <form onSubmit={searchNearbyStock} className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Producto, SKU o código...')}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                step="0.0001"
                value={coords.lat}
                onChange={(e) => setCoords({ ...coords, lat: Number(e.target.value) })}
                placeholder={t('Lat')}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="number"
                step="0.0001"
                value={coords.lng}
                onChange={(e) => setCoords({ ...coords, lng: Number(e.target.value) })}
                placeholder={t('Lng')}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="number"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                placeholder={t('Radio km')}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold"
            >
              {searching ? t('Calculando distancias...') : t('Buscar Stock Cercano')}
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {nearbyResults.length === 0 ? (
              <p className="text-slate-500 text-center py-6">
                 {t('Ingresa un producto y presiona buscar para ordenar sedes por cercanía (km).')} </p>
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
                      {item.business_name}  {t('· Stock:')} <strong>{item.current_stock}</strong>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-teal-600">{t('{{v0}} km', { v0: Number(item.distance_km).toFixed(1) })}</div>
                    <div className="text-[11px] font-semibold">{formatMoney(item.selling_price, settings)}</div>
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
