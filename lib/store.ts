import { create } from "zustand";
import { User, Transaction } from "@/lib/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  updateBalance: (newBalance: number) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  setAuth: (user, token) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    }
    set({ user, token, isAuthenticated: true });
  },
  clearAuth: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    set({ user: null, token: null, isAuthenticated: false });
  },
  updateBalance: (newBalance) =>
    set((state) => ({
      user: state.user ? { ...state.user, balance: newBalance } : null,
    })),
}));

interface DispenserState {
  rfidScanned: string | null;
  isProcessing: boolean;
  currentTransaction: Transaction | null;
  setRfidScanned: (uuid: string | null) => void;
  setProcessing: (processing: boolean) => void;
  setCurrentTransaction: (transaction: Transaction | null) => void;
  reset: () => void;
}

export const useDispenserStore = create<DispenserState>((set) => ({
  rfidScanned: null,
  isProcessing: false,
  currentTransaction: null,
  setRfidScanned: (uuid) => set({ rfidScanned: uuid }),
  setProcessing: (processing) => set({ isProcessing: processing }),
  setCurrentTransaction: (transaction) =>
    set({ currentTransaction: transaction }),
  reset: () =>
    set({ rfidScanned: null, isProcessing: false, currentTransaction: null }),
}));

interface AdminState {
  selectedTab: "users" | "transactions" | "rfids";
  setSelectedTab: (tab: "users" | "transactions" | "rfids") => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  selectedTab: "users",
  setSelectedTab: (tab) => set({ selectedTab: tab }),
}));
