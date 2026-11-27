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
        <img src="/icon.svg" alt="" width={36} height={36} />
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

export function ItemSheet() {
  const { state, sheetItem, closeSheet, saveItem, removeItem } = usePantry();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState("");
  const open = sheetItem !== undefined;
  const editing = sheetItem ?? null;
  const ids = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setDraft(
        editing
          ? { ...editing, expires: editing.expires ?? "" }
          : EMPTY,
      );
      setError("");
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, editing]);

  const known = state?.items ?? [];
  const match = !editing ? known.find((i) => i.name.toLowerCase() === draft.name.trim().toLowerCase()) : undefined;

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  function onName(value: string) {
    const hit = known.find((i) => i.name.toLowerCase() === value.trim().toLowerCase());
    setDraft((d) =>
      hit && !editing ? { ...d, name: value, place: hit.place, unit: hit.unit, min: hit.min, section: hit.section } : { ...d, name: value },
    );
    if (error) setError("");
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
        <div className="sheet-grip" aria-hidden="true" />
        <h2 id={`${ids}-title`} className="sheet-title">
          {editing ? editing.name : "O que entrou em casa?"}
        </h2>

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

        <fieldset className="field">
          <legend>Onde guardar</legend>
          <div className="segmented">
            {PLACES.map((p) => (
              <label key={p.id} className="segment">
                <input type="radio" name="place" value={p.id} checked={draft.place === p.id} onChange={() => set("place", p.id)} />
                <span>{p.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field-row">
          <div className="field">
            <span className="label" id={`${ids}-qty`}>
              Quantidade
            </span>
            <div className="stepper stepper-lg" role="group" aria-labelledby={`${ids}-qty`}>
              <button type="button" aria-label="Menos" onClick={() => set("qty", Math.max(0, draft.qty - 1))} disabled={draft.qty <= 0}>
                <IconMinus />
              </button>
              <input
                className="stepper-value"
                inputMode="decimal"
                aria-label="Quantidade"
                value={draft.qty}
                onChange={(e) => {
                  const n = Number(e.target.value.replace(",", "."));
                  if (!Number.isNaN(n) && n >= 0) set("qty", n);
                }}
              />
              <button type="button" aria-label="Mais" onClick={() => set("qty", draft.qty + 1)}>
                <IconPlus />
              </button>
            </div>
          </div>
          <div className="field">
            <label htmlFor={`${ids}-unit`}>Unidade</label>
            <select id={`${ids}-unit`} className="input" value={draft.unit} onChange={(e) => set("unit", e.target.value)} disabled={!!match}>
              {UNITS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor={`${ids}-exp`}>
            Validade <span className="optional">opcional</span>
          </label>
          <input id={`${ids}-exp`} type="date" className="input" value={draft.expires} onChange={(e) => set("expires", e.target.value)} />
        </div>

        <details className="more" open={!!editing}>
          <summary>Aviso de falta e seção do mercado</summary>
          <div className="field-row">
            <div className="field">
              <label htmlFor={`${ids}-min`}>Avisar quando tiver</label>
              <input
                id={`${ids}-min`}
                className="input"
                type="number"
                min={0}
                inputMode="numeric"
                value={draft.min}
                onChange={(e) => set("min", Math.max(0, Number(e.target.value)))}
                aria-describedby={`${ids}-min-hint`}
              />
              <p className="field-hint" id={`${ids}-min-hint`}>
                Ou menos. 0 avisa só quando acabar.
              </p>
            </div>
            <div className="field">
              <label htmlFor={`${ids}-sec`}>Seção</label>
              <select
                id={`${ids}-sec`}
                className="input"
                value={draft.section}
                onChange={(e) => {
                  const section = e.target.value as Section;
                  setDraft((d) => ({ ...d, section, place: editing || d.name ? d.place : defaultPlaceFor(section) }));
                }}
              >
                {SECTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </details>

        <div className="sheet-actions">
          {editing && (
            <button
              type="button"
              className="btn btn-quiet btn-danger"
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

export function fmtQty(n: number) {
  return Number.isInteger(n) ? String(n) : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Abrindo a despensa">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
      ))}
    </div>
  );
}
