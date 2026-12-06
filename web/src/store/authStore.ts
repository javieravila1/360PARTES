import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../api/client';
import { useBusinessStore } from './businessStore';

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  is_active: boolean;
  global_role: string;
  is_staff_only: boolean;
  can_manage_businesses: boolean;
  roles: string[];
  businesses_count: number;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  userLoaded: boolean;
  setAuthenticated: (status: boolean) => void;
  fetchMe: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      userLoaded: false,
      setAuthenticated: (status) => set({ isAuthenticated: status }),
      fetchMe: async () => {
        try {
          const { data } = await apiClient.get<AuthUser>('/auth/me');
          set({ user: data, isAuthenticated: true, userLoaded: true });
          return data;
        } catch (e: any) {
          if (e?.response?.status === 401) {
            useBusinessStore.getState().clearBusiness();
            set({ isAuthenticated: false, user: null, userLoaded: true });
          } else {
            set({ userLoaded: true });
          }
          return null;
        }
      },
      logout: async () => {
        try {
          await apiClient.post('/auth/logout');
        } catch (e) {
          console.error(e);
        }
        useBusinessStore.getState().clearBusiness();
        set({ isAuthenticated: false, user: null, userLoaded: false });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    }
  )
);
