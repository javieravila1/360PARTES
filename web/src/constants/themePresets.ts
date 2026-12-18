export interface ThemePreset {
  key: string;
  label: string;
  primary_color: string;
  accent_color: string;
  background_color: string;
  surface_color: string;
  sidebar_color: string;
  text_color: string;
  dark_background_color: string;
  dark_surface_color: string;
  dark_text_color: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    key: 'industrial_steel',
    label: 'Acero Industrial (Base)',
    primary_color: '#0F4C81',
    accent_color: '#D97706',
    background_color: '#F4F5F7',
    surface_color: '#FFFFFF',
    sidebar_color: '#111827',
    text_color: '#0F172A',
    dark_background_color: '#0B0F17',
    dark_surface_color: '#131A26',
    dark_text_color: '#F1F5F9',
  },
  {
    key: 'graphite_amber',
    label: 'Grafito & Ámbar',
    primary_color: '#B45309',
    accent_color: '#0F766E',
    background_color: '#F5F5F4',
    surface_color: '#FFFFFF',
    sidebar_color: '#1C1917',
    text_color: '#1C1917',
    dark_background_color: '#0C0A09',
    dark_surface_color: '#1C1917',
    dark_text_color: '#FAFAF9',
  },
  {
    key: 'emerald_precision',
    label: 'Esmeralda Precisión',
    primary_color: '#047857',
    accent_color: '#0284C7',
    background_color: '#F3F6F5',
    surface_color: '#FFFFFF',
    sidebar_color: '#0D241E',
    text_color: '#0F172A',
    dark_background_color: '#071310',
    dark_surface_color: '#0F221D',
    dark_text_color: '#ECFDF5',
  },
  {
    key: 'crimson_motors',
    label: 'Rojo Automotriz',
    primary_color: '#B91C1C',
    accent_color: '#0F4C81',
    background_color: '#F6F6F7',
    surface_color: '#FFFFFF',
    sidebar_color: '#18181B',
    text_color: '#18181B',
    dark_background_color: '#09090B',
    dark_surface_color: '#18181B',
    dark_text_color: '#FAFAFA',
  },
  {
    key: 'cobalt_executive',
    label: 'Cobalto Ejecutivo',
    primary_color: '#1D4ED8',
    accent_color: '#0891B2',
    background_color: '#F1F5F9',
    surface_color: '#FFFFFF',
    sidebar_color: '#0F172A',
    text_color: '#0F172A',
    dark_background_color: '#020617',
    dark_surface_color: '#0F172A',
    dark_text_color: '#F8FAFC',
  },
];

export const COLOR_FIELD_KEYS = new Set([
  'primary_color',
  'accent_color',
  'background_color',
  'surface_color',
  'sidebar_color',
  'text_color',
  'dark_background_color',
  'dark_surface_color',
  'dark_text_color',
]);

export const COLOR_FIELDS_META = [
  { key: 'primary_color', label: 'Color Primario' },
  { key: 'accent_color', label: 'Color Acento' },
  { key: 'sidebar_color', label: 'Barra Lateral' },
  { key: 'background_color', label: 'Fondo (Claro)' },
  { key: 'surface_color', label: 'Tarjetas (Claro)' },
  { key: 'text_color', label: 'Texto (Claro)' },
  { key: 'dark_background_color', label: 'Fondo (Oscuro)' },
  { key: 'dark_surface_color', label: 'Tarjetas (Oscuro)' },
  { key: 'dark_text_color', label: 'Texto (Oscuro)' },
] as const;

export const FONT_SCALE_OPTIONS = [
  { key: 'sm', label: 'Compacto', percent: '90%' },
  { key: 'md', label: 'Normal', percent: '100%' },
  { key: 'lg', label: 'Grande', percent: '110%' },
  { key: 'xl', label: 'Extra', percent: '120%' },
] as const;

export const CONTRAST_OPTIONS = [
  { key: 'soft', label: 'Suave' },
  { key: 'standard', label: 'Estándar' },
  { key: 'high', label: 'Alto contraste' },
] as const;

export const RADIUS_OPTIONS = [
  { key: 'sharp', label: 'Recto (4px)' },
  { key: 'md', label: 'Precisión (10px)' },
  { key: 'rounded', label: 'Suave (16px)' },
] as const;

export const isValidHexColor = (val: unknown): val is string =>
  typeof val === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val.trim());
