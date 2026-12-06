import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../api/client';
import { useBusinessStore } from './businessStore';

export interface TenantBranding {
  brand_name: string;
  brand_subtitle: string;
  logo_url?: string | null;
  primary_color: string;
  accent_color: string;
  industry_type: string;
  item_label_singular: string;
  item_label_plural: string;
  business_label_singular: string;
  business_label_plural: string;
}

export interface TenantConfig {
  branding: TenantBranding;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
  max_businesses?: number | null;
  max_staff?: number | null;
}

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  is_active: boolean;
  global_role: string;
  is_superadmin?: boolean;
  is_staff_only: boolean;
  can_manage_businesses: boolean;
  roles: string[];
  businesses_count: number;
  tenant_config?: TenantConfig;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  userLoaded: boolean;
  setAuthenticated: (status: boolean) => void;
  fetchMe: () => Promise<AuthUser | null>;
  hasModule: (moduleKey: string) => boolean;
  hasPermission: (resource: string, action: string) => boolean;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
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
      hasModule: (moduleKey: string) => {
        const u = get().user;
        if (!u) return true;
        if (u.is_superadmin) return true;
        const mods = u.tenant_config?.enabled_modules;
        if (!mods || !(moduleKey in mods)) return true;
        return Boolean(mods[moduleKey]);
      },
      hasPermission: (resource: string, action: string) => {
        const u = get().user;
        if (!u) return true;
        if (u.is_superadmin) return true;
        const perms = u.tenant_config?.permissions_matrix;
        if (!perms || !perms[resource] || !(action in perms[resource])) return true;
        return Boolean(perms[resource][action]);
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
