import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../api/client';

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
  /** Preferencias visuales personales guardadas por usuario (sincronizadas con DB y localStorage). */
  userPrefsById: Record<string, PersonalVisualPrefs>;
  setUserPrefs: (userId: string, patch: Partial<PersonalVisualPrefs>) => void;
  hydrateFromServer: (userId: string, prefs?: PersonalVisualPrefs | null) => void;
  resetUserPrefs: (userId: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      darkMode: false,
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      userPrefsById: {},
      setUserPrefs: (userId, patch) => {
        const merged: PersonalVisualPrefs = {
          ...(get().userPrefsById[userId] || {}),
          ...patch,
        };
        set((state) => ({
          userPrefsById: {
            ...state.userPrefsById,
            [userId]: merged,
          },
        }));
        if (userId && userId !== 'anonymous') {
          apiClient.put('/auth/my-preferences', { ui_preferences: merged }).catch(() => {});
        }
      },
      hydrateFromServer: (userId, prefs) => {
        if (!userId || !prefs || Object.keys(prefs).length === 0) return;
        set((state) => ({
          userPrefsById: {
            ...state.userPrefsById,
            [userId]: {
              ...(state.userPrefsById[userId] || {}),
              ...prefs,
            },
          },
        }));
      },
      resetUserPrefs: (userId) => {
        set((state) => {
          const next = { ...state.userPrefsById };
          delete next[userId];
          return { userPrefsById: next };
        });
        if (userId && userId !== 'anonymous') {
          apiClient.put('/auth/my-preferences', { ui_preferences: {} }).catch(() => {});
        }
      },
    }),
    { name: 'theme-storage' }
  )
);
