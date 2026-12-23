import { ApiError, entryToApi, itemToApi, recipeToApi, send, type ConsumeEvent } from "./api";
import type { ListEntry, Item, Recipe } from "./pantry";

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

export function resetQueue() {
  queue = [];
  inflight = null;
  try {
    localStorage.removeItem(QKEY);
  } catch {}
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
  } catch {}
}

export function loadQueue() {
  try {
    const raw = JSON.parse(localStorage.getItem(QKEY) ?? "[]");
    if (Array.isArray(raw)) queue = raw.filter((o) => o && typeof o.key === "string" && typeof o.path === "string");
  } catch {
    queue = [];
  }
}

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

export function enqueueDiff(
  prev: { items: Item[]; list: ListEntry[]; recipes: Recipe[] },
  next: { items: Item[]; list: ListEntry[]; recipes: Recipe[] },
) {
  const changed = <T extends { id: string }>(a: T[], b: T[]) => {
    const old = new Map(a.map((x) => [x.id, JSON.stringify(x)]));
    return {
      put: b.filter((x) => old.get(x.id) !== JSON.stringify(x)),
      del: a.filter((x) => !b.some((y) => y.id === x.id)),
    };
  };
  const it = changed(prev.items, next.items);
  const li = changed(prev.list, next.list);
  const rc = changed(prev.recipes, next.recipes);
  const put = (kind: "items" | "list" | "recipes", id: string, body: unknown) =>
    enqueue({ key: `${kind}:${id}`, method: "PUT", path: `/${kind}/${id}`, body });
  const del = (kind: "items" | "list" | "recipes", id: string) => enqueue({ key: `${kind}:${id}`, method: "DELETE", path: `/${kind}/${id}` });
  it.put.forEach((i) => put("items", i.id, itemToApi(i)));
  li.put.forEach((e) => put("list", e.id, entryToApi(e)));
  rc.put.forEach((r) => put("recipes", r.id, recipeToApi(r)));
  rc.del.forEach((r) => del("recipes", r.id));
  li.del.forEach((e) => del("list", e.id));
  it.del.forEach((i) => del("items", i.id));
}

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
