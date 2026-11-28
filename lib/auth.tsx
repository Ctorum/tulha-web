"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearPantryCache } from "./pantry";
import { resetQueue } from "./sync";
import {
  clearAuthSnapshot,
  getAuthSnapshot,
  send,
  setAuthSnapshot,
  type AuthHousehold,
  type AuthSnapshot,
  type AuthUser,
} from "./api";

export type Member = { user_id: string; email: string; role: "owner" | "member"; joined_at: string };
export type HouseholdDetail = AuthHousehold & { members: Member[] };
export type ApiTokenInfo = { id: string; name: string; created_at: string; last_used_at: string | null };
export type NewApiToken = ApiTokenInfo & { token: string };

type AuthState = {
  ready: boolean;
  token: string | null;
  user: AuthUser | null;
  household: AuthHousehold | null;
};

type RegisterResp = { token: string; user: AuthUser; household: null };
type LoginResp = { token: string; user: AuthUser; household: AuthHousehold | null };
type HouseholdResp = { token: string; household: AuthHousehold };

type AuthApi = AuthState & {
  register: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  createHousehold: (name: string) => Promise<void>;
  joinHousehold: (code: string) => Promise<void>;
  refreshHousehold: () => Promise<HouseholdDetail>;
  leaveOrDeleteHousehold: () => Promise<void>;
  removeMember: (userId: string) => Promise<void>;
  createApiToken: (name: string) => Promise<NewApiToken>;
  listApiTokens: () => Promise<ApiTokenInfo[]>;
  revokeApiToken: (id: string) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthApi | null>(null);

function fromSnapshot(s: AuthSnapshot | null): AuthState {
  return { ready: true, token: s?.token ?? null, user: s?.user ?? null, household: s?.household ?? null };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ ready: false, token: null, user: null, household: null });

  useEffect(() => {
    setState(fromSnapshot(getAuthSnapshot()));
    const onUnauthorized = () => setState(fromSnapshot(null));
    window.addEventListener("tulha:unauthorized", onUnauthorized);
    return () => window.removeEventListener("tulha:unauthorized", onUnauthorized);
  }, []);

  const apply = useCallback((snap: AuthSnapshot) => {
    setAuthSnapshot(snap);
    setState(fromSnapshot(snap));
  }, []);

  const register = useCallback(
    async (email: string, password: string) => {
      const d = await send<RegisterResp>("POST", "/auth/register", { email, password });
      apply({ token: d.token, user: d.user, household: d.household });
    },
    [apply],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const d = await send<LoginResp>("POST", "/auth/login", { email, password });
      apply({ token: d.token, user: d.user, household: d.household });
    },
    [apply],
  );

  const createHousehold = useCallback(
    async (name: string) => {
      const d = await send<HouseholdResp>("POST", "/households", { name });
      if (!state.user) throw new Error("sem usuário autenticado");
      apply({ token: d.token, user: state.user, household: d.household });
    },
    [apply, state.user],
  );

  const joinHousehold = useCallback(
    async (code: string) => {
      const d = await send<HouseholdResp>("POST", "/households/join", { code });
      if (!state.user) throw new Error("sem usuário autenticado");
      apply({ token: d.token, user: state.user, household: d.household });
    },
    [apply, state.user],
  );

  const refreshHousehold = useCallback(async () => send<HouseholdDetail>("GET", "/households/me"), []);

  const leaveOrDeleteHousehold = useCallback(async () => {
    if (!state.token || !state.user) return;
    if (state.household?.role === "owner") {
      await send("DELETE", "/households");
    } else {
      await send("DELETE", "/households/me");
    }
    clearPantryCache();
    resetQueue();
    apply({ token: state.token, user: state.user, household: null });
  }, [state.household, state.user, state.token, apply]);

  const removeMember = useCallback(async (userId: string) => {
    await send("DELETE", `/households/members/${userId}`);
  }, []);

  const createApiToken = useCallback(async (name: string) => send<NewApiToken>("POST", "/auth/tokens", { name }), []);

  const listApiTokens = useCallback(async () => send<ApiTokenInfo[]>("GET", "/auth/tokens"), []);

  const revokeApiToken = useCallback(async (id: string) => {
    await send("DELETE", `/auth/tokens/${id}`);
  }, []);

  const logout = useCallback(() => {
    clearAuthSnapshot();
    clearPantryCache();
    resetQueue();
    setState(fromSnapshot(null));
  }, []);

  return (
    <Ctx.Provider
      value={{
        ...state,
        register,
        login,
        createHousehold,
        joinHousehold,
        refreshHousehold,
        leaveOrDeleteHousehold,
        removeMember,
        createApiToken,
        listApiTokens,
        revokeApiToken,
        logout,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
