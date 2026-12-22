import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { APP_CONFIG } from "@/config/app";

export interface PlatformSettings {
  name: string;
  description: string;
  supportEmail: string;
  country: string;
  currency: string;
  locale: string;
  acceptOrders: boolean;
  preparationTime: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  paymentAccountName: string;
  mobileMoneyNumber: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  paymentInstructions: string;
}

interface SettingsState {
  settings: PlatformSettings;
  updateSettings: (updates: Partial<PlatformSettings>) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  name: APP_CONFIG.name,
  description: APP_CONFIG.description,
  supportEmail: APP_CONFIG.contact.email,
  country: APP_CONFIG.country,
  currency: APP_CONFIG.currency,
  locale: APP_CONFIG.locale,
  acceptOrders: true,
  preparationTime: 30,
  deliveryFee: 0,
  freeDeliveryThreshold: 0,
  primaryColor: APP_CONFIG.branding.primary,
  secondaryColor: APP_CONFIG.branding.secondary,
  backgroundColor: APP_CONFIG.branding.background,
  paymentAccountName: "",
  mobileMoneyNumber: "",
  bankName: "",
  bankAccountNumber: "",
  bankAccountName: "",
  paymentInstructions: "",
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: "innsaveur-platform-settings",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
