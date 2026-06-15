import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import * as SecureStore from "expo-secure-store";
import { authAPI, setApiToken } from "../api/client";
import type { User, LoginCredentials, RegisterData } from "../../types/auth";

const secureStorage = {
  getItem: async (name: string) => {
    try {
      const value = await SecureStore.getItemAsync(name);
      return value;
    } catch {
      return null;
    }
  },
  setItem: async (name: string, value: string) => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string) => {
    await SecureStore.deleteItemAsync(name);
  },
};

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,

      setLoading: (loading: boolean) => set({ isLoading: loading }),

      login: async (credentials: LoginCredentials) => {
        const response = await authAPI.login(credentials.email, credentials.password);
        const accessToken = response?.tokens?.accessToken || response?.token;
        const userData = response?.user;

        if (!accessToken) throw new Error("No se recibió token");

        setApiToken(accessToken);
        set({ user: userData, token: accessToken, isAuthenticated: true });
      },

      register: async (data: RegisterData) => {
        const response = await authAPI.register(data.name, data.email, data.password);
        const accessToken = response?.tokens?.accessToken || response?.token;
        const userData = response?.user;

        if (!accessToken) throw new Error("No se recibió token");

        setApiToken(accessToken);
        set({ user: userData, token: accessToken, isAuthenticated: true });
      },

      logout: async () => {
        setApiToken(null);
        set({ user: null, token: null, isAuthenticated: false });
      },

      refreshUser: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const response = await authAPI.getProfile(token);
          const userData = response?.user || response;
          set({ user: userData });
        } catch {
          await get().logout();
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
          state.isAuthenticated = !!state.token;
          if (state.token) {
            setApiToken(state.token);
          }
        }
      },
    },
  ),
);
