import { create } from "zustand";
import { persist } from "zustand/middleware";
import apiClient, { beginLogoutSession, finishLogoutSession } from "../api/client";
import { clearOfflineApiCache } from "../utils/offlineApiCache";
import { useBusinessStore } from "./businessStore";
import { useThemeStore, type PersonalVisualPrefs } from "./themeStore";
import type { OperationalSettings } from "../utils/formatting";

export interface LoginDesignConfig {
  layout?: "split" | "split_reversed" | "centered" | string;
  theme?: "light" | "dark" | "brand" | string;
  background_style?: "photo" | "gradient" | "solid" | string;
  background_image_url?: string | null;
  badge_text?: string;
  headline?: string;
  description?: string;
  form_title?: string;
  form_subtitle?: string;
  button_text?: string;
  show_feature_cards?: boolean;
}

export interface TenantBranding {
  brand_name: string;
  brand_subtitle: string;
  logo_url?: string | null;
  primary_color: string;
  accent_color: string;
  background_color?: string;
  surface_color?: string;
  sidebar_color?: string;
  text_color?: string;
  dark_background_color?: string;
  dark_surface_color?: string;
  dark_text_color?: string;
  contrast_level?: "soft" | "standard" | "high" | string;
  font_scale?: "sm" | "md" | "lg" | "xl" | string;
  font_family?: "albert" | "inter" | "jakarta" | "dm" | "ibm" | "outfit" | "space" | "lora" | string;
  sidebar_icon_style?: "minimal" | "filled" | "badges" | "stickers" | string;
  sidebar_icon_size?: "sm" | "md" | "lg" | "xl" | string;
  ui_density?: "compact" | "standard" | "comfortable" | string;
  dashboard_widgets?: Record<string, boolean>;
  border_radius?: "sharp" | "md" | "rounded" | string;
  theme_mode?: "system" | "light" | "dark" | string;
  industry_type: string;
  item_label_singular: string;
  item_label_plural: string;
  business_label_singular: string;
  business_label_plural: string;
  login_config?: LoginDesignConfig;
}

export interface AISubscription {
  status: "inactive" | "trial" | "active" | "expired" | string;
  is_active: boolean;
  expires_at?: string | null;
  monthly_limit?: number | null;
  used_this_month: number;
  remaining?: number | null;
}

export interface TenantBillingInfo {
  billing_model: "LIFETIME_CORE" | "SAAS_SUBSCRIPTION" | string;
  billing_cycle: "MONTHLY" | "ANNUAL" | string;
  is_lifetime_core: boolean;
  core_status: string;
  core_expires_at?: string | null;
  core_days_remaining?: number | null;
  core_grace_days_left?: number;
  core_locked: boolean;
  core_warning: boolean;
  plan_monthly_price?: number;
  addons_status: string;
  addons_expires_at?: string | null;
  addons_days_remaining?: number | null;
  addons_grace_days_left?: number;
  addons_locked: boolean;
  addons_warning: boolean;
  addons_monthly_price?: number;
  plan_grace_days?: number;
  payment_url?: string | null;
  billing_notes?: string | null;
}

export interface EmployeeOperationalRules {
  hide_costs_and_margins: boolean;
  max_discount_pct: number;
  require_supervisor_pin_cancel: boolean;
  require_supervisor_pin_discount: boolean;
  has_supervisor_pin?: boolean;
  work_schedule_enabled: boolean;
  work_schedule_start: string;
  work_schedule_end: string;
  work_schedule_days: number[];
  work_schedule_timezone: string;
}

export interface TenantConfig {
  slug?: string | null;
  plan_id?: string | null;
  plan_status?: string | null;
  plan_expires_at?: string | null;
  plan_grace_days?: number | null;
  billing?: TenantBillingInfo;
  has_custom_ai_key?: boolean;
  branding: TenantBranding;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
  employee_rules?: EmployeeOperationalRules;
  settings?: OperationalSettings;
  max_businesses?: number | null;
  max_staff?: number | null;
  ai_subscription?: AISubscription;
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
  is_employee?: boolean;
  has_business_access?: boolean;
  is_staff_only: boolean;
  can_manage_businesses: boolean;
  roles: string[];
  businesses_count: number;
  ui_preferences?: PersonalVisualPrefs | null;
  must_change_password?: boolean;
  privacy_policy_accepted?: boolean;
  privacy_policy_accepted_at?: string | null;
  privacy_policy_version?: string | null;
  tenant_config?: TenantConfig;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  userLoaded: boolean;
  setAuthenticated: (status: boolean) => void;
  fetchMe: () => Promise<AuthUser | null>;
  updateBrandingLocal: (patch: Partial<TenantBranding>) => void;
  hasModule: (moduleKey: string) => boolean;
  hasPermission: (resource: string, action: string) => boolean;
  canUseCopilot: () => boolean;
  logout: () => Promise<void>;
}

let inflightFetchMe: Promise<AuthUser | null> | null = null;

export const clearOriginAuthCache = () => {
  try {
    localStorage.removeItem("auth-storage");
    localStorage.removeItem("business-storage");
  } catch {
    // ignore storage errors
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      userLoaded: false,
      setAuthenticated: (status) => {
        if (status) finishLogoutSession();
        set({ isAuthenticated: status });
      },
      updateBrandingLocal: (patch) => {
        const u = get().user;
        if (!u || !u.tenant_config) return;
        set({
          user: {
            ...u,
            tenant_config: {
              ...u.tenant_config,
              branding: {
                ...u.tenant_config.branding,
                ...patch,
              },
            },
          },
        });
      },
      fetchMe: async () => {
        if (inflightFetchMe) return inflightFetchMe;
        inflightFetchMe = (async () => {
          try {
            const { data } = await apiClient.get<AuthUser>("/auth/me");
            finishLogoutSession();
            set({ user: data, isAuthenticated: true, userLoaded: true });
            if (data?.id && data?.ui_preferences) {
              useThemeStore
                .getState()
                .hydrateFromServer(data.id, data.ui_preferences);
            }
            return data;
          } catch (e: any) {
            if (e?.response?.status === 401) {
              useBusinessStore.getState().clearBusiness();
              set({ isAuthenticated: false, user: null, userLoaded: true });
            } else {
              set({ userLoaded: true });
            }
            return null;
          } finally {
            inflightFetchMe = null;
          }
        })();
        return inflightFetchMe;
      },
      hasModule: (moduleKey: string) => {
        const u = get().user;
        if (!u) return false;
        if (u.is_superadmin) return true;
        const optInModules = new Set([
          "ai_copilot",
          "online_payments",
          "electronic_invoicing",
          "accounting_bridge",
          "geo_maps",
          "bi_builder",
          "commercial_docs",
          "customer_portal",
        ]);
        const billing = u.tenant_config?.billing;
        if (billing?.is_lifetime_core) {
          if (optInModules.has(moduleKey) && billing.addons_locked) {
            return false;
          }
        } else if (billing?.core_locked) {
          return false;
        }
        const mods = u.tenant_config?.enabled_modules;
        if (moduleKey === "ai_copilot") {
          const subActive = Boolean(
            u.tenant_config?.ai_subscription?.is_active,
          );
          return Boolean(mods?.ai_copilot) && subActive;
        }
        if (!mods || !(moduleKey in mods)) {
          return !optInModules.has(moduleKey);
        }
        return Boolean(mods[moduleKey]);
      },
      hasPermission: (resource: string, action: string) => {
        const u = get().user;
        if (!u) return true;
        if (u.is_superadmin) return true;
        const perms = u.tenant_config?.permissions_matrix;
        if (!perms || !perms[resource] || !(action in perms[resource]))
          return true;
        return Boolean(perms[resource][action]);
      },
      canUseCopilot: () => {
        if (!get().userLoaded) return false;
        const u = get().user;
        if (!u) return false;
        if (u.is_superadmin) return true;
        const modOn = Boolean(u.tenant_config?.enabled_modules?.ai_copilot);
        const subOn = Boolean(u.tenant_config?.ai_subscription?.is_active);
        const canView = Boolean(
          u.tenant_config?.permissions_matrix?.ai_copilot?.view,
        );
        return modOn && subOn && canView;
      },
      logout: async () => {
        beginLogoutSession();
        useBusinessStore.getState().clearBusiness();
        set({ isAuthenticated: false, user: null, userLoaded: true });
        clearOriginAuthCache();
        void clearOfflineApiCache();
        try {
          await apiClient.post("/auth/logout");
        } catch {
          // Sesión ya expirada o desconectada: no mostrar errores al cerrar sesión
        } finally {
          setTimeout(() => finishLogoutSession(), 300);
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    },
  ),
);
