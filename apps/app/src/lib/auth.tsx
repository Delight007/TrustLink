/**
 * Auth session state: wallet challenge/verify login, token + user
 * persistence via expo-secure-store (localStorage on web).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

import { authApi } from "@/lib/api";
import type { User } from "@/lib/types";
import { getAddress, signMessage } from "@/lib/wallet";

const TOKEN_KEY = "trustlink.session_token";
const USER_KEY = "trustlink.session_user";

interface AuthState {
  user: User | null;
  token: string | null;
  /** True until the persisted session has been checked. */
  loading: boolean;
  walletAddress: string | null;
  login: () => Promise<User | null>;
  loginWithSignature: (challengeId: string, signature: string) => Promise<User | null>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function storageSet(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      window.localStorage.setItem(key, value);
      return;
    } catch {
      /* fall through */
    }
  }
  await SecureStore.setItemAsync(key, value);
}

async function storageDelete(key: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      window.localStorage.removeItem(key);
      return;
    } catch {
      /* fall through */
    }
  }
  await SecureStore.deleteItemAsync(key);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore persisted session on mount; validate the token against /me.
  useEffect(() => {
    (async () => {
      try {
        const [savedToken, , address] = await Promise.all([
          storageGet(TOKEN_KEY),
          storageGet(USER_KEY),
          getAddress().catch(() => null),
        ]);
        setWalletAddress(address);
        if (savedToken) {
          try {
            const fresh = await authApi.me(savedToken);
            setToken(savedToken);
            setUser(fresh);
            await storageSet(USER_KEY, JSON.stringify(fresh));
          } catch {
            // Expired/invalid session — clear it.
            await storageDelete(TOKEN_KEY);
            await storageDelete(USER_KEY);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async () => {
    const address = await getAddress();
    setWalletAddress(address);
    const challenge = await authApi.challenge(address);
    const signature = await signMessage(challenge.message);
    const res = await authApi.verify(challenge.challenge_id, signature);
    setToken(res.token);
    setUser(res.user);
    await storageSet(TOKEN_KEY, res.token);
    await storageSet(USER_KEY, JSON.stringify(res.user));
    return res.user;
  }, []);

  // External wallet path: caller produced a base58 signature over the
  // challenge message (e.g. Phantom via wallet-adapter).
  const loginWithSignature = useCallback(
    async (challengeId: string, signature: string) => {
      const res = await authApi.verify(challengeId, signature);
      setToken(res.token);
      setUser(res.user);
      setWalletAddress(res.user.wallets[0]?.address ?? null);
      await storageSet(TOKEN_KEY, res.token);
      await storageSet(USER_KEY, JSON.stringify(res.user));
      return res.user;
    },
    [],
  );

  const refreshUser = useCallback(async () => {
    if (!token) return;
    const fresh = await authApi.me(token);
    setUser(fresh);
    await storageSet(USER_KEY, JSON.stringify(fresh));
  }, [token]);

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    await storageDelete(TOKEN_KEY);
    await storageDelete(USER_KEY);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, walletAddress, login, logout, refreshUser, loginWithSignature }),
    [user, token, loading, walletAddress, login, logout, refreshUser, loginWithSignature],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function isProfileComplete(user: User | null | undefined): boolean {
  return Boolean(user?.display_name?.trim());
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
