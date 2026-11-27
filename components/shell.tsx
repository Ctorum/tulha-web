"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  PLACES,
  SECTIONS,
  UNITS,
  daysUntil,
  defaultPlaceFor,
  newItemId,
  usePantry,
  type Item,
  type Place,
  type Section,
} from "@/lib/pantry";
import { CATALOG, type CatalogItem } from "@/lib/catalog";
import { QtyField, fmtQty } from "./qty-field";
import { ThemeToggle } from "./theme-toggle";
import { IconAlert, IconBars, IconClock, IconList, IconMinus, IconPlus, IconShelf, IconTrash } from "./icons";

const LINKS = [
  { href: "/", label: "Despensa", Icon: IconShelf },
  { href: "/vence", label: "Vence logo", Icon: IconClock },
  { href: "/lista", label: "Lista", Icon: IconList },
  { href: "/consumo", label: "Consumo", Icon: IconBars },
];

export function Nav() {
  const path = usePathname();
  const { state, openSheet } = usePantry();
  const soon = state?.items.filter((i) => i.qty > 0 && i.expires && daysUntil(i.expires) <= 7).length ?? 0;
  const pending = state?.list.filter((e) => !e.checked).length ?? 0;
  const badges: Record<string, number> = { "/vence": soon, "/lista": pending };

  return (
    <nav className="nav" aria-label="Principal">
      <span className="nav-brand" aria-hidden="true">
        <img src="/icon-192.png" alt="" width={36} height={36} style={{ imageRendering: "pixelated" }} />
        Tulha
      </span>
      <ul className="nav-list">
        {LINKS.map(({ href, label, Icon }, idx) => {
          const active = path === href;
          return (
            <li key={href} style={{ order: idx < 2 ? idx : idx + 1 }}>
              <Link href={href} className="nav-link" aria-current={active ? "page" : undefined}>
                <span className="nav-icon">
                  <Icon />
                  {badges[href] > 0 && (
                    <span className="nav-badge" data-kind={href === "/vence" ? "soon" : undefined} aria-label={`${badges[href]} pendentes`}>
                      {badges[href]}
                    </span>
                  )}
                </span>
                <span className="nav-label">{label}</span>
              </Link>
            </li>
          );
        })}
        <li className="nav-add-slot">
          <button type="button" className="nav-add" onClick={() => openSheet()}>
            <IconPlus size={24} />
            <span className="nav-label">Adicionar</span>
          </button>
        </li>
      </ul>
      <ThemeToggle />
    </nav>
  );
}

export function Toast() {
  const { toast, undo, dismissToast } = usePantry();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismissToast, 5000);
    return () => clearTimeout(t);
  }, [toast, dismissToast]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.undo && (
            <button type="button" className="toast-undo" onClick={undo}>
              Desfazer
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function StorageNotice() {
  const { storageOk, offline, state, retry } = usePantry();
  if (!storageOk)
    return (
      <p className="storage-notice" role="alert">
        <IconAlert size={18} />
        Este navegador não está deixando o Tulha salvar. Dá para usar agora, mas as mudanças somem ao fechar a aba.
      </p>
    );
  if (!offline) return null;
  // sem cache e sem servidor: não há o que mostrar, então a tela fica no esqueleto com este aviso
  return (
    <p className="storage-notice" role="status">
      <IconAlert size={18} />
      <span>
        {state
          ? "Sem conexão com o servidor. As mudanças estão guardadas neste aparelho e serão enviadas quando a conexão voltar."
          : "Não consegui abrir a despensa. Confira a conexão."}
      </span>
      {!state && (
        <button type="button" className="btn btn-small btn-secondary" onClick={() => void retry()}>
          Tentar de novo
        </button>
      )}
    </p>
  );
}

type Draft = {
  name: string;
  place: Place;
  qty: number;
  unit: string;
  expires: string;
  min: number;
  section: Section;
};

const EMPTY: Draft = { name: "", place: "armario", qty: 1, unit: "un", expires: "", min: 0, section: "Mercearia" };

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

// nome e apelidos sem acento e sem caixa -> item do catálogo
const CATALOG_INDEX = new Map<string, CatalogItem>();
for (const c of CATALOG) for (const n of [c.name, ...c.aliases]) if (!CATALOG_INDEX.has(norm(n))) CATALOG_INDEX.set(norm(n), c);

const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const QUICK_DATES = [
  { label: "3 dias", days: 3 },
  { label: "1 semana", days: 7 },
  { label: "1 mês", days: 30 },
];

type Field = "place" | "unit" | "section";

export function ItemSheet() {
  const { state, sheetItem, closeSheet, saveItem, removeItem } = usePantry();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState("");
  // campos que a pessoa já mexeu: a sugestão do catálogo não passa por cima
  const touched = useRef<Set<Field>>(new Set());
  const open = sheetItem !== undefined;
  const editing = sheetItem ?? null;
  const ids = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setDraft(editing ? { ...editing, expires: editing.expires ?? "" } : EMPTY);
      setError("");
      touched.current = new Set();
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, editing]);

  const known = state?.items ?? [];
  const knownNames = new Set(known.map((i) => norm(i.name)));
  const suggestions = CATALOG.filter((c) => !knownNames.has(norm(c.name)));
  const match = !editing ? known.find((i) => norm(i.name) === norm(draft.name)) : undefined;

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  function pick(k: Field, v: Draft[Field]) {
    touched.current.add(k);
    setDraft((d) => ({ ...d, [k]: v }));
  }

  function onName(value: string) {
    if (error) setError("");
    if (editing) return setDraft((d) => ({ ...d, name: value }));
    const hit = known.find((i) => norm(i.name) === norm(value));
    if (hit) return setDraft((d) => ({ ...d, name: value, place: hit.place, unit: hit.unit, min: hit.min, section: hit.section }));
    const cat = CATALOG_INDEX.get(norm(value));
    setDraft((d) => {
      if (!cat) return { ...d, name: value };
      const t = touched.current;
      const section = t.has("section") ? d.section : cat.section;
      return {
        ...d,
        name: value,
        section,
        unit: t.has("unit") || !(UNITS as readonly string[]).includes(cat.unit) ? d.unit : cat.unit,
        place: t.has("place") ? d.place : defaultPlaceFor(section),
      };
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setError("Dê um nome ao item. Ex.: arroz, leite, sabão em pó.");
      return;
    }
    const expires = draft.expires || undefined;
    if (match) {
      saveItem({ ...match, qty: match.qty + draft.qty, place: draft.place, expires: expires ?? match.expires });
    } else {
      saveItem({
        id: editing?.id ?? newItemId(),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        place: draft.place,
        qty: draft.qty,
        unit: draft.unit,
        min: draft.min,
        section: draft.section,
        expires,
      });
    }
    closeSheet();
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={`${ids}-title`}
      onClose={closeSheet}
      onClick={(e) => e.target === e.currentTarget && closeSheet()}
    >
      <form className="sheet-body" onSubmit={onSubmit} noValidate>
        <div className="sheet-head">
          <div className="sheet-grip" aria-hidden="true" />
          <h2 id={`${ids}-title`} className="sheet-title">
            {editing ? editing.name : "O que entrou em casa?"}
          </h2>
        </div>

        <div className="sheet-scroll">
          <div className="field">
            <label htmlFor={`${ids}-name`}>Nome</label>
            <input
              id={`${ids}-name`}
              className="input"
              value={draft.name}
              onChange={(e) => onName(e.target.value)}
              list={`${ids}-known`}
              autoComplete="off"
              enterKeyHint="next"
              placeholder="Ex.: leite integral"
              aria-invalid={!!error}
              aria-describedby={error ? `${ids}-err` : match ? `${ids}-hint` : undefined}
              autoFocus
            />
            <datalist id={`${ids}-known`}>
              {known.map((i) => (
                <option key={i.id} value={i.name} />
              ))}
              {suggestions.map((c) => (
                <option key={c.slug} value={c.name} />
              ))}
            </datalist>
            {error && (
              <p className="field-error" id={`${ids}-err`}>
                {error}
              </p>
            )}
            {match && !error && (
              <p className="field-hint" id={`${ids}-hint`}>
                Já tem {fmtQty(match.qty)} {match.unit} em casa. Vou somar.
              </p>
            )}
          </div>

          <div className="sheet-group">
            <div className="field-row field-row-qty">
              <div className="field">
                <span className="label" id={`${ids}-qty`}>
                  Quantidade
                </span>
                <div className="stepper stepper-lg" role="group" aria-labelledby={`${ids}-qty`}>
                  <button type="button" aria-label="Menos" onClick={() => set("qty", Math.max(0, draft.qty - 1))} disabled={draft.qty <= 0}>
                    <IconMinus size={18} />
                  </button>
                  <QtyField value={draft.qty} label="Quantidade" onCommit={(n) => set("qty", n)} />
                  <button type="button" aria-label="Mais" onClick={() => set("qty", +(draft.qty + 1).toFixed(2))}>
                    <IconPlus size={18} />
                  </button>
                </div>
              </div>
              <div className="field">
                <label htmlFor={`${ids}-unit`}>Unidade</label>
                <select id={`${ids}-unit`} className="input" value={draft.unit} onChange={(e) => pick("unit", e.target.value)} disabled={!!match}>
                  {UNITS.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="field">
              <legend>Onde guardar</legend>
              <div className="places">
                {PLACES.map((p) => (
                  <label key={p.id} className="place">
                    <input type="radio" name={`${ids}-place`} value={p.id} checked={draft.place === p.id} onChange={() => pick("place", p.id)} />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="field">
            <label htmlFor={`${ids}-exp`}>
              Validade <span className="optional">opcional</span>
            </label>
            <div className="date-line">
              <input id={`${ids}-exp`} type="date" className="input" value={draft.expires} onChange={(e) => set("expires", e.target.value)} />
              <div className="quick" role="group" aria-label="Validade rápida, a partir de hoje">
                {QUICK_DATES.map((q) => (
                  <button key={q.days} type="button" className="quick-btn" onClick={() => set("expires", inDays(q.days))}>
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <details className="more" open={!!editing}>
            <summary>
              <span>Seção do mercado e aviso de falta</span>
              <span className="more-meta">
                {draft.section}
                {draft.min > 0 && ` · avisa em ${fmtQty(draft.min)}`}
              </span>
            </summary>
            <div className="more-body">
              <div className="field">
                <label htmlFor={`${ids}-sec`}>Seção</label>
                <select
                  id={`${ids}-sec`}
                  className="input"
                  value={draft.section}
                  onChange={(e) => {
                    const section = e.target.value as Section;
                    touched.current.add("section");
                    setDraft((d) => ({ ...d, section, place: editing || touched.current.has("place") ? d.place : defaultPlaceFor(section) }));
                  }}
                >
                  {SECTIONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <span className="label" id={`${ids}-min`}>
                  Avisar quando tiver
                </span>
                <div className="min-line">
                  <div className="stepper stepper-lg" role="group" aria-labelledby={`${ids}-min`}>
                    <button type="button" aria-label="Menos" onClick={() => set("min", Math.max(0, draft.min - 1))} disabled={draft.min <= 0}>
                      <IconMinus size={18} />
                    </button>
                    <QtyField value={draft.min} label="Avisar quando tiver" onCommit={(n) => set("min", n)} />
                    <button type="button" aria-label="Mais" onClick={() => set("min", +(draft.min + 1).toFixed(2))}>
                      <IconPlus size={18} />
                    </button>
                  </div>
                  <p className="field-hint">{draft.min > 0 ? "ou menos. Aí entra na lista." : "0 avisa só quando acabar."}</p>
                </div>
              </div>
            </div>
          </details>
        </div>

        <div className="sheet-actions">
          {editing && (
            <button
              type="button"
              className="btn btn-quiet btn-danger sheet-delete"
              onClick={() => {
                removeItem(editing.id);
                closeSheet();
              }}
            >
              <IconTrash size={18} />
              Excluir
            </button>
          )}
          <button type="button" className="btn btn-quiet" onClick={closeSheet}>
            Voltar
          </button>
          <button type="submit" className="btn btn-primary">
            {editing ? "Salvar" : match ? "Somar à despensa" : "Guardar"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export { fmtQty };

export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Abrindo a despensa">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
      ))}
    </div>
  );
}
