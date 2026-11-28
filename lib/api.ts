// Cliente da API do Tulha. Envelope: {success, message, data?, detail?}. JSON em snake_case.
// Todo o mapeamento snake_case <-> camelCase vive aqui.

import { PLACES, SECTIONS, type Item, type ListEntry, type Place, type Section } from "./pantry";

// Sem env: a API fica no mesmo host em que a página foi aberta (localhost ou IP da rede de casa), porta 8081.
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? (typeof window === "undefined" ? "http://localhost:8081" : `http://${window.location.hostname}:8081`)
).replace(/\/+$/, "");

/** status 0 = sem resposta (offline, DNS, timeout, CORS). */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public detail?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
  /** Vale tentar de novo depois? Falha de rede, servidor com problema ou limite de taxa. */
  get retryable() {
    return this.status === 0 || this.status >= 500 || this.status === 408 || this.status === 429;
  }
}

// Sessão (token + usuário + tulha), uma chave só. lib/auth.tsx é o dono do formato;
// esta camada só lê/escreve o token para anexar no header e limpa tudo num 401.
const AUTH_KEY = "tulha:auth:v1";

export type AuthUser = { id: string; email: string };
export type AuthHousehold = { id: string; name: string; role: "owner" | "member"; invite_code?: string };
export type AuthSnapshot = { token: string; user: AuthUser; household: AuthHousehold | null };

export function getAuthSnapshot(): AuthSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSnapshot;
    return parsed?.token ? parsed : null;
  } catch {
    return null;
  }
}

export function setAuthSnapshot(snap: AuthSnapshot) {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(snap));
  } catch {
    // sem armazenamento: a sessão vive só em memória (no React), some ao recarregar
  }
}

export function clearAuthSnapshot() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    // ok
  }
}

type Envelope<T> = { success: boolean; message: string; data?: T; detail?: string };

export async function send<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getAuthSnapshot()?.token;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: Object.keys(headers).length ? headers : undefined,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ApiError(0, "Sem conexão com o servidor.");
  }
  let env: Envelope<T> | null = null;
  try {
    env = (await res.json()) as Envelope<T>;
  } catch {
    // proxy devolvendo HTML, corpo vazio etc.
  }
  if (res.status === 401 && token) {
    clearAuthSnapshot();
    window.dispatchEvent(new Event("tulha:unauthorized"));
  }
  if (!res.ok || !env || env.success === false) {
    throw new ApiError(res.status || 502, env?.message ?? `Erro ${res.status}`, env?.detail);
  }
  return env.data as T;
}

type ApiItem = {
  id: string;
  name: string;
  place: string;
  section: string;
  qty: number;
  unit: string;
  min: number;
  expires: string | null;
};
type ApiEntry = {
  id: string;
  name: string;
  section: string;
  item_id: string | null;
  qty: number;
  checked: boolean;
  expires: string | null;
};

// Valor desconhecido vindo do servidor não pode quebrar a tela.
const place = (p: string): Place => (PLACES.some((x) => x.id === p) ? (p as Place) : "armario");
const section = (s: string): Section => ((SECTIONS as readonly string[]).includes(s) ? (s as Section) : "Mercearia");

export const itemFromApi = (i: ApiItem): Item => ({
  id: i.id,
  name: i.name,
  place: place(i.place),
  section: section(i.section),
  qty: Number(i.qty) || 0,
  unit: i.unit,
  min: Number(i.min) || 0,
  expires: i.expires ?? undefined,
});

export const itemToApi = (i: Item): ApiItem => ({
  id: i.id,
  name: i.name,
  place: i.place,
  section: i.section,
  qty: i.qty,
  unit: i.unit,
  min: i.min,
  expires: i.expires ?? null,
});

export const entryFromApi = (e: ApiEntry): ListEntry => ({
  id: e.id,
  name: e.name,
  section: section(e.section),
  itemId: e.item_id ?? undefined,
  qty: Number(e.qty) || 0,
  checked: !!e.checked,
  expires: e.expires ?? undefined,
});

export const entryToApi = (e: ListEntry): ApiEntry => ({
  id: e.id,
  name: e.name,
  section: e.section,
  item_id: e.itemId ?? null,
  qty: e.qty,
  checked: e.checked,
  expires: e.expires ?? null,
});

export type ConsumeEvent = {
  id: string;
  item_id: string | null;
  name: string;
  section: string;
  unit: string;
  kind: "used" | "discarded";
  amount: number;
  occurred_at: string;
};

export async function getState() {
  const d = await send<{ items: ApiItem[] | null; list: ApiEntry[] | null }>("GET", "/state");
  return { items: (d?.items ?? []).map(itemFromApi), list: (d?.list ?? []).map(entryFromApi) };
}
