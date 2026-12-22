"use client";

import { useEffect, useId, useRef, useState } from "react";
import { newRecipeId, usePantry, type Ingredient } from "@/lib/pantry";
import { norm, searchIngredients } from "./shell";
import { QtyField, fmtQty } from "./qty-field";
import { IconMinus, IconPlus, IconTrash, IconX } from "./icons";
import { ItemIcon } from "./item-icon";

type IngredientDraft = { key: string; name: string; qty: number; unit: string };
type Draft = { name: string; servings: number; instructions: string; ingredients: IngredientDraft[] };

let rowSeq = 0;
const newRow = (): IngredientDraft => ({ key: `row-${++rowSeq}`, name: "", qty: 1, unit: "un" });

const EMPTY: Draft = { name: "", servings: 2, instructions: "", ingredients: [newRow()] };

export function RecipeSheet() {
  const { state, sheetRecipe, closeRecipeSheet, saveRecipe, removeRecipe } = usePantry();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState("");
  const [openRow, setOpenRow] = useState<string | null>(null);
  const open = sheetRecipe !== undefined;
  const editing = sheetRecipe ?? null;
  const ids = useId();
  const known = state?.items ?? [];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setDraft(
        editing
          ? {
              name: editing.name,
              servings: editing.servings,
              instructions: editing.instructions,
              ingredients: editing.ingredients.map((i) => ({ key: `row-${++rowSeq}`, name: i.name, qty: i.qty, unit: i.unit })),
            }
          : { ...EMPTY, ingredients: [newRow()] },
      );
      setError("");
      setOpenRow(null);
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, editing]);

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  function setRow(key: string, patch: Partial<IngredientDraft>) {
    setDraft((d) => ({ ...d, ingredients: d.ingredients.map((r) => (r.key === key ? { ...r, ...patch } : r)) }));
  }

  function onRowName(key: string, value: string) {
    const hit = known.find((i) => norm(i.name) === norm(value));
    setRow(key, hit ? { name: value, unit: hit.unit } : { name: value });
  }

  function addRow() {
    setDraft((d) => ({ ...d, ingredients: [...d.ingredients, newRow()] }));
  }

  function removeRow(key: string) {
    setDraft((d) => ({ ...d, ingredients: d.ingredients.length > 1 ? d.ingredients.filter((r) => r.key !== key) : d.ingredients }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = draft.name.trim();
    const rows = draft.ingredients.filter((r) => r.name.trim());
    if (!name) {
      setError("Dê um nome à receita.");
      return;
    }
    if (rows.length === 0) {
      setError("Adicione pelo menos um ingrediente.");
      return;
    }
    const ingredients: Ingredient[] = rows.map((r) => {
      const match = known.find((i) => norm(i.name) === norm(r.name));
      return { name: match?.name ?? r.name.trim(), qty: r.qty, unit: r.unit || match?.unit || "un", itemId: match?.id };
    });
    saveRecipe({
      id: editing?.id ?? newRecipeId(),
      name,
      servings: Math.max(1, Math.round(draft.servings)),
      instructions: draft.instructions.trim(),
      ingredients,
    });
    closeRecipeSheet();
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={`${ids}-title`}
      onClose={closeRecipeSheet}
      onClick={(e) => e.target === e.currentTarget && closeRecipeSheet()}
    >
      <form className="sheet-body" onSubmit={onSubmit} noValidate>
        <div className="sheet-head">
          <div className="sheet-grip" aria-hidden="true" />
          <h2 id={`${ids}-title`} className="sheet-title">
            {editing ? editing.name : "Nova receita"}
          </h2>
        </div>

        <div className="sheet-scroll">
          <div className="field">
            <label htmlFor={`${ids}-name`}>Nome</label>
            <input
              id={`${ids}-name`}
              className="input"
              value={draft.name}
              onChange={(e) => {
                if (error) setError("");
                set("name", e.target.value);
              }}
              placeholder="Ex.: Bolo de cenoura da vó"
              aria-invalid={!!error}
              autoFocus={!editing}
            />
            {error && <p className="field-error">{error}</p>}
          </div>

          <div className="field">
            <span className="label" id={`${ids}-servings`}>
              Porções
            </span>
            <div className="stepper stepper-lg" role="group" aria-labelledby={`${ids}-servings`}>
              <button type="button" aria-label="Menos" onClick={() => set("servings", Math.max(1, draft.servings - 1))} disabled={draft.servings <= 1}>
                <IconMinus size={18} />
              </button>
              <QtyField value={draft.servings} min={1} label="Porções" onCommit={(n) => set("servings", Math.max(1, Math.round(n)))} />
              <button type="button" aria-label="Mais" onClick={() => set("servings", draft.servings + 1)}>
                <IconPlus size={18} />
              </button>
            </div>
          </div>

          <div className="field">
            <span className="label">Ingredientes</span>
            <ul className="recipe-ingredients">
              {draft.ingredients.map((row) => {
                const match = known.find((i) => norm(i.name) === norm(row.name));
                const hits = !match ? searchIngredients(row.name, known) : [];
                const showResults = openRow === row.key && row.name.trim().length > 0 && !match;
                return (
                  <li key={row.key} className="recipe-ingredient-row">
                    <div className="combobox">
                      <input
                        className="input"
                        value={row.name}
                        placeholder="Nome do ingrediente"
                        autoComplete="off"
                        onChange={(e) => onRowName(row.key, e.target.value)}
                        onFocus={() => setOpenRow(row.key)}
                        onBlur={() => setTimeout(() => setOpenRow((k) => (k === row.key ? null : k)), 150)}
                        role="combobox"
                        aria-expanded={showResults}
                        aria-autocomplete="list"
                      />
                      {showResults && hits.length > 0 && (
                        <ul className="combobox-results" role="listbox">
                          {hits.map((h) => (
                            <li key={h.key} role="option">
                              <button
                                type="button"
                                className="combobox-option"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  onRowName(row.key, h.name);
                                  setOpenRow(null);
                                }}
                              >
                                <ItemIcon name={h.name} section={h.section} size={32} />
                                <span className="combobox-option-text">
                                  <span className="combobox-option-name">{h.name}</span>
                                  {h.known && (
                                    <span className="combobox-option-meta">
                                      Já tem {fmtQty(h.known.qty)} {h.unit} em casa
                                    </span>
                                  )}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="stepper" role="group" aria-label={`Quantidade de ${row.name || "ingrediente"}`}>
                      <button type="button" aria-label="Menos" onClick={() => setRow(row.key, { qty: Math.max(0, +(row.qty - 1).toFixed(2)) })}>
                        <IconMinus size={16} />
                      </button>
                      <QtyField value={row.qty} unit={row.unit} label={`Quantidade de ${row.name || "ingrediente"}`} onCommit={(n) => setRow(row.key, { qty: n })} />
                      <button type="button" aria-label="Mais" onClick={() => setRow(row.key, { qty: +(row.qty + 1).toFixed(2) })}>
                        <IconPlus size={16} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Remover ingrediente"
                      onClick={() => removeRow(row.key)}
                      disabled={draft.ingredients.length <= 1}
                    >
                      <IconX size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="btn btn-quiet btn-small" onClick={addRow}>
              <IconPlus size={16} />
              Adicionar ingrediente
            </button>
          </div>

          <div className="field">
            <label htmlFor={`${ids}-instructions`}>Modo de preparo</label>
            <textarea
              id={`${ids}-instructions`}
              className="input textarea"
              rows={6}
              value={draft.instructions}
              onChange={(e) => set("instructions", e.target.value)}
              placeholder="Passo a passo, um por linha"
            />
          </div>
        </div>

        <div className="sheet-actions">
          {editing && (
            <button
              type="button"
              className="btn btn-quiet btn-danger sheet-delete"
              onClick={() => {
                removeRecipe(editing.id);
                closeRecipeSheet();
              }}
            >
              <IconTrash size={18} />
              Excluir
            </button>
          )}
          <button type="button" className="btn btn-quiet" onClick={closeRecipeSheet}>
            Voltar
          </button>
          <button type="submit" className="btn btn-primary">
            Salvar
          </button>
        </div>
      </form>
    </dialog>
  );
}
