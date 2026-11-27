"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type Place = "armario" | "geladeira" | "freezer";

export const PLACES: { id: Place; label: string }[] = [
  { id: "armario", label: "Armário" },
  { id: "geladeira", label: "Geladeira" },
  { id: "freezer", label: "Freezer" },
];

export const SECTIONS = [
  "Hortifrúti",
  "Padaria",
  "Laticínios",
  "Carnes e ovos",
  "Mercearia",
  "Bebidas",
  "Congelados",
  "Limpeza",
  "Higiene",
] as const;
export type Section = (typeof SECTIONS)[number];

export const UNITS = ["un", "pct", "cx", "lata", "kg", "g", "L", "garrafa", "pote"] as const;

export type Item = {
  id: string;
  name: string;
  place: Place;
  section: Section;
  qty: number;
  unit: string;
  min: number;
  expires?: string; // YYYY-MM-DD
};

export type ListEntry = {
  id: string;
  name: string;
  section: Section;
  itemId?: string;
  qty: number;
  checked: boolean;
  expires?: string;
};

type State = { items: Item[]; list: ListEntry[] };
type Toast = { id: number; message: string; undo?: State };

const KEY = "tulha:v1";

export const uid = () => Math.random().toString(36).slice(2, 10);

export function isoDate(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function daysUntil(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

const WEEKDAY = new Intl.DateTimeFormat("pt-BR", { weekday: "long" });
const SHORT = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });

/** "venceu ontem", "vence hoje", "vence quinta", "vence 12 de dez." */
export function expiryLabel(iso: string) {
  const n = daysUntil(iso);
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (n < -1) return `venceu há ${-n} dias`;
  if (n === -1) return "venceu ontem";
  if (n === 0) return "vence hoje";
  if (n === 1) return "vence amanhã";
  if (n < 7) return `vence ${WEEKDAY.format(date).replace("-feira", "")}`;
  return `vence ${SHORT.format(date)}`;
}

export function expiryTone(iso?: string): "late" | "soon" | "ok" | undefined {
  if (!iso) return undefined;
  const n = daysUntil(iso);
  if (n < 0) return "late";
  if (n <= 3) return "soon";
  return "ok";
}

function seed(): State {
  const inDays = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return isoDate(d);
  };
  const items: Item[] = [
    { id: uid(), name: "Arroz", place: "armario", section: "Mercearia", qty: 2, unit: "pct", min: 1 },
    { id: uid(), name: "Feijão carioca", place: "armario", section: "Mercearia", qty: 1, unit: "pct", min: 1 },
    { id: uid(), name: "Café", place: "armario", section: "Mercearia", qty: 0, unit: "pct", min: 1 },
    { id: uid(), name: "Azeite", place: "armario", section: "Mercearia", qty: 1, unit: "garrafa", min: 0, expires: inDays(120) },
    { id: uid(), name: "Macarrão", place: "armario", section: "Mercearia", qty: 3, unit: "pct", min: 1 },
    { id: uid(), name: "Molho de tomate", place: "armario", section: "Mercearia", qty: 4, unit: "cx", min: 2, expires: inDays(60) },
    { id: uid(), name: "Aveia", place: "armario", section: "Mercearia", qty: 1, unit: "pct", min: 0, expires: inDays(5) },
    { id: uid(), name: "Leite integral", place: "geladeira", section: "Laticínios", qty: 3, unit: "L", min: 2, expires: inDays(4) },
    { id: uid(), name: "Iogurte natural", place: "geladeira", section: "Laticínios", qty: 2, unit: "pote", min: 0, expires: inDays(1) },
    { id: uid(), name: "Queijo minas", place: "geladeira", section: "Laticínios", qty: 1, unit: "un", min: 0, expires: inDays(0) },
    { id: uid(), name: "Ovos", place: "geladeira", section: "Carnes e ovos", qty: 8, unit: "un", min: 6, expires: inDays(12) },
    { id: uid(), name: "Alface", place: "geladeira", section: "Hortifrúti", qty: 1, unit: "un", min: 0, expires: inDays(-1) },
    { id: uid(), name: "Manteiga", place: "geladeira", section: "Laticínios", qty: 1, unit: "pote", min: 0, expires: inDays(25) },
    { id: uid(), name: "Peito de frango", place: "freezer", section: "Carnes e ovos", qty: 2, unit: "kg", min: 1, expires: inDays(40) },
    { id: uid(), name: "Pão de queijo", place: "freezer", section: "Congelados", qty: 1, unit: "pct", min: 0, expires: inDays(90) },
    { id: uid(), name: "Polpa de maracujá", place: "freezer", section: "Congelados", qty: 0, unit: "pct", min: 2 },
  ];
  const list: ListEntry[] = items
    .filter((i) => i.min > 0 && i.qty <= i.min)
    .map((i) => ({ id: uid(), name: i.name, section: i.section, itemId: i.id, qty: 1, checked: false }));
  list.push({ id: uid(), name: "Bananas", section: "Hortifrúti", qty: 1, checked: false });
  return { items, list };
}

function load(): State {
  const raw = localStorage.getItem(KEY);
  if (!raw) return seed();
  const parsed = JSON.parse(raw) as State;
  if (!Array.isArray(parsed.items) || !Array.isArray(parsed.list)) return seed();
  return parsed;
}

/** Puts an item on the list when it runs low, unless it's already there. */
function ensureListed(list: ListEntry[], item: Item): ListEntry[] {
  if (item.qty > item.min && item.qty > 0) return list;
  if (list.some((e) => e.itemId === item.id && !e.checked)) return list;
  return [...list, { id: uid(), name: item.name, section: item.section, itemId: item.id, qty: 1, checked: false }];
}

function useStore() {
  const [state, setState] = useState<State | null>(null);
  const [storageOk, setStorageOk] = useState(true);
  const [toast, setToast] = useState<Toast | null>(null);
  const stateRef = useRef<State | null>(null);
  stateRef.current = state;

  useEffect(() => {
    try {
      setState(load());
    } catch {
      setStorageOk(false);
      setState(seed());
    }
  }, []);

  useEffect(() => {
    if (!state || !storageOk) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      setStorageOk(false);
    }
  }, [state, storageOk]);

  /** Applies a change; if `message` is given, shows a toast that can undo it. */
  const commit = useCallback((fn: (s: State) => State, message?: string) => {
    const prev = stateRef.current;
    if (!prev) return;
    const next = fn(prev);
    setState(next);
    if (message) setToast({ id: Date.now(), message, undo: prev });
  }, []);

  const undo = useCallback(() => {
    setToast((t) => {
      if (t?.undo) setState(t.undo);
      return null;
    });
  }, []);

  const adjust = useCallback(
    (id: string, delta: number) =>
      commit((s) => {
        const items = s.items.map((i) => (i.id === id ? { ...i, qty: Math.max(0, +(i.qty + delta).toFixed(2)) } : i));
        const item = items.find((i) => i.id === id)!;
        return { items, list: delta < 0 ? ensureListed(s.list, item) : s.list };
      }, undefined),
    [commit],
  );

  /** Decrement with a toast when it ran out and went to the list. */
  const consume = useCallback(
    (id: string) => {
      const s = stateRef.current;
      const item = s?.items.find((i) => i.id === id);
      if (!item || item.qty <= 0) return;
      const left = Math.max(0, item.qty - 1);
      const listed = left <= item.min && !s!.list.some((e) => e.itemId === id && !e.checked);
      const message =
        left === 0
          ? `Acabou: ${item.name.toLowerCase()}. Está na lista.`
          : listed
            ? `${item.name} acabando. Pus na lista.`
            : undefined;
      commit((st) => {
        const items = st.items.map((i) => (i.id === id ? { ...i, qty: left } : i));
        return { items, list: ensureListed(st.list, items.find((i) => i.id === id)!) };
      }, message);
    },
    [commit],
  );

  const finish = useCallback(
    (id: string, how: "used" | "discarded") => {
      const item = stateRef.current?.items.find((i) => i.id === id);
      if (!item) return;
      const message =
        how === "used" ? `${item.name}: marcado como usado.` : `${item.name} foi para o lixo. Fica para a próxima.`;
      commit((s) => {
        const items = s.items.map((i) => (i.id === id ? { ...i, qty: 0, expires: undefined } : i));
        return { items, list: ensureListed(s.list, items.find((i) => i.id === id)!) };
      }, message);
    },
    [commit],
  );

  const saveItem = useCallback(
    (item: Item) => {
      const exists = stateRef.current?.items.some((i) => i.id === item.id);
      commit(
        (s) => ({
          items: exists ? s.items.map((i) => (i.id === item.id ? item : i)) : [...s.items, item],
          list: s.list.map((e) => (e.itemId === item.id ? { ...e, name: item.name, section: item.section } : e)),
        }),
        exists ? undefined : `${item.name} guardado.`,
      );
    },
    [commit],
  );

  const removeItem = useCallback(
    (id: string) => {
      const item = stateRef.current?.items.find((i) => i.id === id);
      commit(
        (s) => ({
          items: s.items.filter((i) => i.id !== id),
          list: s.list.map((e) => (e.itemId === id ? { ...e, itemId: undefined } : e)),
        }),
        `${item?.name ?? "Item"} excluído.`,
      );
    },
    [commit],
  );

  const addToList = useCallback(
    (name: string, section: Section) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      commit((s) => {
        const match = s.items.find((i) => i.name.toLowerCase() === trimmed.toLowerCase());
        if (s.list.some((e) => !e.checked && e.name.toLowerCase() === trimmed.toLowerCase())) return s;
        return {
          ...s,
          list: [
            ...s.list,
            { id: uid(), name: match?.name ?? trimmed, section: match?.section ?? section, itemId: match?.id, qty: 1, checked: false },
          ],
        };
      });
    },
    [commit],
  );

  const updateEntry = useCallback(
    (id: string, patch: Partial<ListEntry>) =>
      commit((s) => ({ ...s, list: s.list.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
    [commit],
  );

  const removeEntry = useCallback(
    (id: string) => {
      const entry = stateRef.current?.list.find((e) => e.id === id);
      commit((s) => ({ ...s, list: s.list.filter((e) => e.id !== id) }), `${entry?.name ?? "Item"} saiu da lista.`);
    },
    [commit],
  );

  /** Moves every checked entry into the pantry. */
  const storeCart = useCallback(
    (defaultPlace: (section: Section) => Place) => {
      const s = stateRef.current;
      const count = s?.list.filter((e) => e.checked).length ?? 0;
      if (!count) return;
      commit(
        (st) => {
          let items = [...st.items];
          for (const e of st.list.filter((x) => x.checked)) {
            const idx = items.findIndex((i) => i.id === e.itemId || i.name.toLowerCase() === e.name.toLowerCase());
            if (idx >= 0) {
              const cur = items[idx];
              items[idx] = { ...cur, qty: cur.qty + e.qty, expires: e.expires ?? cur.expires };
            } else {
              items.push({
                id: uid(),
                name: e.name,
                section: e.section,
                place: defaultPlace(e.section),
                qty: e.qty,
                unit: "un",
                min: 0,
                expires: e.expires,
              });
            }
          }
          return { items, list: st.list.filter((x) => !x.checked) };
        },
        count === 1 ? "1 item guardado na despensa." : `${count} itens guardados na despensa.`,
      );
    },
    [commit],
  );

  const dismissToast = useCallback(() => setToast(null), []);

  return {
    state,
    storageOk,
    toast,
    undo,
    dismissToast,
    adjust,
    consume,
    finish,
    saveItem,
    removeItem,
    addToList,
    updateEntry,
    removeEntry,
    storeCart,
  };
}

type Store = ReturnType<typeof useStore> & { openSheet: (item?: Item) => void; sheetItem: Item | null | undefined; closeSheet: () => void };

const Ctx = createContext<Store | null>(null);

export function PantryProvider({ children }: { children: React.ReactNode }) {
  const store = useStore();
  // undefined = closed, null = new item, Item = editing
  const [sheetItem, setSheetItem] = useState<Item | null | undefined>(undefined);
  const openSheet = useCallback((item?: Item) => setSheetItem(item ?? null), []);
  const closeSheet = useCallback(() => setSheetItem(undefined), []);
  return <Ctx.Provider value={{ ...store, sheetItem, openSheet, closeSheet }}>{children}</Ctx.Provider>;
}

export function usePantry() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePantry precisa estar dentro de <PantryProvider>");
  return ctx;
}

export function defaultPlaceFor(section: Section): Place {
  if (section === "Congelados") return "freezer";
  if (section === "Laticínios" || section === "Hortifrúti" || section === "Carnes e ovos") return "geladeira";
  return "armario";
}
