import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PersonalVisualPrefs {
  theme_mode?: 'system' | 'light' | 'dark';
  contrast_level?: 'soft' | 'standard' | 'high';
  font_scale?: 'sm' | 'md' | 'lg' | 'xl';
  border_radius?: 'sharp' | 'md' | 'rounded';
  reduced_motion?: boolean;
  reading_guide?: boolean;
  reduce_transparency?: boolean;
}

interface ThemeState {
  darkMode: boolean;
  toggleDarkMode: () => void;
  /** Preferencias visuales personales guardadas por usuario (especialmente útil para encargados y accesibilidad local). */
  userPrefsById: Record<string, PersonalVisualPrefs>;
  setUserPrefs: (userId: string, patch: Partial<PersonalVisualPrefs>) => void;
  resetUserPrefs: (userId: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      darkMode: false,
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      userPrefsById: {},
      setUserPrefs: (userId, patch) =>
        set((state) => ({
          userPrefsById: {
            ...state.userPrefsById,
            [userId]: {
              ...(state.userPrefsById[userId] || {}),
              ...patch,
            },
          },
        })),
      resetUserPrefs: (userId) =>
        set((state) => {
          const next = { ...state.userPrefsById };
          delete next[userId];
          return { userPrefsById: next };
        }),
    }),
    { name: 'theme-storage' }
  )
);
