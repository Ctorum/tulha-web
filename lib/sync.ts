// Fila de operações pendentes. Cada commit vira PUT/DELETE; se a API não responder, a operação fica
// no localStorage e é reenviada em ordem. Nunca descarta dado por falha de rede.
//
// ponytail: última escrita vence. Sem merge entre aparelhos nem versionamento: dois aparelhos
// editando o mesmo item offline ao mesmo tempo sobrescrevem um ao outro. Se virar problema,
// mandar updated_at no PUT e resolver conflito no servidor (If-Unmodified-Since).

import { ApiError, entryToApi, itemToApi, send, type ConsumeEvent } from "./api";
import type { ListEntry, Item } from "./pantry";

type Op = { key: string; method: "PUT" | "DELETE" | "POST"; path: string; body?: unknown };

const QKEY = "tulha:queue:v1";
let queue: Op[] = [];
let inflight: Op | null = null;
let running = false;
let again = false;
let offline = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const isOffline = () => offline;
export const pendingCount = () => queue.length;

/** Logout/troca de conta: descarta a fila pendente em vez de reenviá-la sob
 *  outro token (operações em aberto pertencem à sessão/tulha anterior). */
export function resetQueue() {
  queue = [];
  inflight = null;
  try {
    localStorage.removeItem(QKEY);
  } catch {
    // sem armazenamento: nada a limpar
  }
  emit();
}
export function setOffline(v: boolean) {
  if (offline !== v) {
    offline = v;
    emit();
  }
}

function persist() {
  try {
    localStorage.setItem(QKEY, JSON.stringify(queue));
  } catch {
    // sem armazenamento: a fila vive só em memória
  }
}

export function loadQueue() {
  try {
    const raw = JSON.parse(localStorage.getItem(QKEY) ?? "[]");
    if (Array.isArray(raw)) queue = raw.filter((o) => o && typeof o.key === "string" && typeof o.path === "string");
  } catch {
    queue = [];
  }
}

/** Coalesce por recurso: a última operação substitui a anterior na mesma posição (mantém a ordem
 *  item -> lista). Um evento ainda não enviado que é desfeito simplesmente some. */
export function enqueue(op: Op) {
  const idx = queue.findIndex((o) => o.key === op.key && o !== inflight);
  if (idx < 0) queue.push(op);
  else if (queue[idx].method === "POST" && op.method === "DELETE") queue.splice(idx, 1);
  else queue[idx] = op;
  persist();
  emit();
  void flush();
}

export function enqueueEvent(e: ConsumeEvent) {
  enqueue({ key: `evt:${e.id}`, method: "POST", path: "/events", body: e });
}
export function dequeueEvent(id: string) {
  enqueue({ key: `evt:${id}`, method: "DELETE", path: `/events/${id}` });
}

/** Diff por id. Ordem importa para a API: itens novos antes das entradas que os citam, e
 *  itens removidos só depois de as entradas deixarem de citá-los. */
export function enqueueDiff(prev: { items: Item[]; list: ListEntry[] }, next: { items: Item[]; list: ListEntry[] }) {
  const changed = <T extends { id: string }>(a: T[], b: T[]) => {
    const old = new Map(a.map((x) => [x.id, JSON.stringify(x)]));
    return {
      put: b.filter((x) => old.get(x.id) !== JSON.stringify(x)),
      del: a.filter((x) => !b.some((y) => y.id === x.id)),
    };
  };
  const it = changed(prev.items, next.items);
  const li = changed(prev.list, next.list);
  const put = (kind: "items" | "list", id: string, body: unknown) =>
    enqueue({ key: `${kind}:${id}`, method: "PUT", path: `/${kind === "items" ? "items" : "list"}/${id}`, body });
  const del = (kind: "items" | "list", id: string) =>
    enqueue({ key: `${kind}:${id}`, method: "DELETE", path: `/${kind === "items" ? "items" : "list"}/${id}` });
  it.put.forEach((i) => put("items", i.id, itemToApi(i)));
  li.put.forEach((e) => put("list", e.id, entryToApi(e)));
  li.del.forEach((e) => del("list", e.id));
  it.del.forEach((i) => del("items", i.id));
}

/** Envia a fila em ordem. Para na primeira falha de rede. Rejeição definitiva (4xx) descarta só
 *  aquela operação, senão a fila travaria para sempre. */
export async function flush(): Promise<void> {
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    do {
      again = false;
      while (queue.length) {
        const op = (inflight = queue[0]);
        try {
          await send(op.method, op.path, op.body);
        } catch (e) {
          if (e instanceof ApiError && !e.retryable) {
            queue = queue.filter((o) => o !== op);
            persist();
            continue;
          }
          setOffline(true);
          return;
        } finally {
          inflight = null;
        }
        queue = queue.filter((o) => o !== op);
        persist();
        emit();
      }
      setOffline(false);
    } while (again);
  } finally {
    running = false;
    emit();
  }
}
