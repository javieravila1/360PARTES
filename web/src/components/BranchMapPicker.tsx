import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Search, Crosshair } from 'lucide-react';
import apiClient from '../api/client';
import { useTranslation } from 'react-i18next';

export interface MapMarkerItem {
  id: string;
  name: string;
  lat: number;
  lng: number;
  subtitle?: string;
  badge?: string;
}

interface BranchMapPickerProps {
  latitude?: number | null;
  longitude?: number | null;
  markers?: MapMarkerItem[];
  interactive?: boolean;
  height?: string;
  onSelectLocation?: (lat: number, lng: number, formattedAddress?: string) => void;
}

export default function BranchMapPicker({
  latitude,
  longitude,
  markers = [],
  interactive = true,
  height = '320px',
  onSelectLocation,
}: BranchMapPickerProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinRef = useRef<L.CircleMarker | null>(null);
  const interactiveRef = useRef(interactive);
  const onSelectRef = useRef(onSelectLocation);
  interactiveRef.current = interactive;
  onSelectRef.current = onSelectLocation;
  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);

  const initialLat = latitude ?? markers[0]?.lat ?? 4.711;
  const initialLng = longitude ?? markers[0]?.lng ?? -74.0721;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [initialLat, initialLng],
      zoom: latitude && longitude ? 14 : 6,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!interactiveRef.current) return;
      const { lat, lng } = e.latlng;
      if (pinRef.current) {
        pinRef.current.setLatLng([lat, lng]);
      } else {
        pinRef.current = L.circleMarker([lat, lng], {
          radius: 10,
          color: '#0284c7',
          fillColor: '#38bdf8',
          fillOpacity: 0.85,
          weight: 3,
        }).addTo(map);
      }
      onSelectRef.current?.(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      pinRef.current = null;
    };
  }, []);

  // Actualizar pin principal cuando cambian coordenadas externas
  useEffect(() => {
    const map = mapRef.current;
    if (!map || latitude == null || longitude == null) return;
    if (pinRef.current) {
      pinRef.current.setLatLng([latitude, longitude]);
    } else {
      pinRef.current = L.circleMarker([latitude, longitude], {
        radius: 10,
        color: '#0284c7',
        fillColor: '#38bdf8',
        fillOpacity: 0.85,
        weight: 3,
      }).addTo(map);
    }
    map.setView([latitude, longitude], Math.max(map.getZoom(), 13));
  }, [latitude, longitude]);

  // Renderizar marcadores múltiples (vista mapa global de sedes)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || markers.length === 0) return;
    const layer = L.layerGroup().addTo(map);
    const bounds: L.LatLngTuple[] = [];
    markers.forEach((m) => {
      if (Number.isFinite(m.lat) && Number.isFinite(m.lng)) {
        bounds.push([m.lat, m.lng]);
        L.circleMarker([m.lat, m.lng], {
          radius: 9,
          color: '#0f766e',
          fillColor: '#14b8a6',
          fillOpacity: 0.9,
          weight: 2.5,
        })
          .bindPopup(
            `<div style="min-width:160px;"><strong>${m.name}</strong>${
              m.subtitle ? `<br/><span style="font-size:12px;color:#475569;">${m.subtitle}</span>` : ''
            }${m.badge ? `<br/><span style="font-size:11px;font-weight:700;color:#0284c7;">${m.badge}</span>` : ''}</div>`
          )
          .addTo(layer);
      }
    });
    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    }
    return () => {
      layer.remove();
    };
  }, [markers]);

  const handleGeocode = async () => {
    if (!searchText.trim()) return;
    setSearching(true);
    try {
      const { data } = await apiClient.get(`/geo/geocode?q=${encodeURIComponent(searchText.trim())}`);
      const first = (data || [])[0];
      if (first && first.latitude && first.longitude) {
        onSelectLocation?.(Number(first.latitude), Number(first.longitude), first.display_name);
        mapRef.current?.setView([Number(first.latitude), Number(first.longitude)], 15);
      }
    } catch {
      // ignore
    } finally {
      setSearching(false);
    }
  };

  const handleMyLocation = async () => {
    const applyLoc = (lat: number, lng: number, label?: string) => {
      onSelectRef.current?.(lat, lng, label);
      mapRef.current?.setView([lat, lng], 15);
      if (mapRef.current) {
        if (pinRef.current) {
          pinRef.current.setLatLng([lat, lng]);
        } else {
          pinRef.current = L.circleMarker([lat, lng], {
            radius: 10,
            color: '#0284c7',
            fillColor: '#38bdf8',
            fillOpacity: 0.85,
            weight: 3,
          }).addTo(mapRef.current);
        }
      }
    };

    const fallbackIp = async () => {
      try {
        const { data } = await apiClient.get('/geo/my-location');
        if (data?.latitude != null && data?.longitude != null) {
          applyLoc(Number(data.latitude), Number(data.longitude), data.city || undefined);
        }
      } catch {
        // ignore
      }
    };

    if (!navigator.geolocation) {
      await fallbackIp();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyLoc(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6)));
      },
      () => {
        fallbackIp();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <div className="space-y-2.5">
      {interactive && (
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGeocode()}
              placeholder={t('Buscar dirección o ciudad en OpenStreetMap...')}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            />
          </div>
          <button
            type="button"
            onClick={handleGeocode}
            disabled={searching}
            className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5" /> {searching ? t('Buscando...') : t('Ubicar')}
          </button>
          <button
            type="button"
            onClick={handleMyLocation}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
          >
            <Crosshair className="w-3.5 h-3.5" />  {t('Mi GPS')} </button>
        </div>
      )}
      <div
        ref={containerRef}
        style={{ height }}
        className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 z-0"
      />
      {interactive && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
           {t('Haz clic en el mapa OpenStreetMap para fijar las coordenadas exactas de la sede.')} {latitude != null && longitude != null ? ` (${latitude}, ${longitude})` : ''}
        </p>
      )}
    </div>
  );
}
