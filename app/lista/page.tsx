"use client";

import { useState } from "react";
import { SECTIONS, defaultPlaceFor, usePantry, type ListEntry } from "@/lib/pantry";
import { Skeleton } from "@/components/shell";
import { QtyField } from "@/components/qty-field";
import { IconBag, IconCheck, IconMinus, IconPlus, IconX } from "@/components/icons";
import { BasketArt } from "@/components/illustrations";
import { ItemIcon } from "@/components/item-icon";

export default function ListPage() {
  const { state, addToList, storeCart } = usePantry();
  const [name, setName] = useState("");

  const list = state?.list ?? [];
  const pending = list.filter((e) => !e.checked);
  const cart = list.filter((e) => e.checked);

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    addToList(name, "Mercearia");
    setName("");
  }

  return (
    <>
      <header className="band band-compact">
        <div className="band-head">
          <h1 className="band-title">Lista de compras</h1>
          {state && list.length > 0 && (
            <p className="band-summary">
              {pending.length === 0
                ? "Tudo no carrinho."
                : `${pending.length === 1 ? "Falta 1 item" : `Faltam ${pending.length} itens`}${cart.length ? `, ${cart.length} no carrinho` : ""}.`}
            </p>
          )}
        </div>
        <form className="search" onSubmit={onAdd}>
          <IconPlus size={20} />
          <label htmlFor="add-list" className="sr-only">
            Adicionar à lista
          </label>
          <input
            id="add-list"
            placeholder="Adicionar à lista"
            value={name}
            onChange={(e) => setName(e.target.value)}
            list="list-known"
            autoComplete="off"
            enterKeyHint="done"
          />
          <datalist id="list-known">
            {state?.items.map((i) => <option key={i.id} value={i.name} />)}
          </datalist>
          {name.trim() && (
            <button type="submit" className="search-submit">
              Pôr na lista
            </button>
          )}
        </form>
      </header>

      <div className="page">
        {!state ? (
          <Skeleton rows={5} />
        ) : list.length === 0 ? (
          <div className="empty">
            <BasketArt />
            <h2>Nada faltando em casa</h2>
            <p>O que acabar na despensa entra aqui sozinho. Para algo novo, escreva no campo acima.</p>
          </div>
        ) : (
          <>
            {pending.length === 0 && (
              <div className="done-note">
                <BasketArt />
                <p>Tudo no carrinho. Ao chegar em casa, guarde as compras na despensa.</p>
              </div>
            )}

            {SECTIONS.map((section) => {
              const group = pending.filter((e) => e.section === section);
              if (!group.length) return null;
              return (
                <section key={section} className="shelf" aria-labelledby={`sec-${section}`}>
                  <h2 className="shelf-title shelf-title-time" id={`sec-${section}`}>
                    <span className="thumb thumb-sm">
                      <ItemIcon name="" section={section} size={24} />
                    </span>
                    {section}
                    <span className="shelf-count">{group.length}</span>
                  </h2>
                  <ul className="rows">
                    {group.map((e) => (
                      <ListRow key={e.id} entry={e} />
                    ))}
                  </ul>
                </section>
              );
            })}

            {cart.length > 0 && (
              <section className="cart" aria-labelledby="cart-title">
                <h2 className="shelf-title" id="cart-title">
                  No carrinho
                  <span className="shelf-count">{cart.length}</span>
                </h2>
                <p className="cart-hint">Ajuste a quantidade e a validade agora, se quiser. Dá para fazer depois também.</p>
                <ul className="rows">
                  {cart.map((e) => (
                    <CartRow key={e.id} entry={e} />
                  ))}
                </ul>
                <div className="cart-bar">
                  <button type="button" className="btn btn-primary btn-block" onClick={() => storeCart(defaultPlaceFor)}>
                    <IconBag size={20} />
                    {cart.length === 1 ? "Guardar 1 item na despensa" : `Guardar ${cart.length} itens na despensa`}
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}

function ListRow({ entry }: { entry: ListEntry }) {
  const { updateEntry, removeEntry } = usePantry();
  return (
    <li className="row row-check">
      <label className="check">
        <input type="checkbox" checked={false} onChange={() => updateEntry(entry.id, { checked: true })} />
        <span className="check-box" aria-hidden="true">
          <IconCheck size={18} />
        </span>
        <span className="row-name">{entry.name}</span>
      </label>
      <button type="button" className="icon-btn" aria-label={`Tirar ${entry.name} da lista`} onClick={() => removeEntry(entry.id)}>
        <IconX size={18} />
      </button>
    </li>
  );
}

function CartRow({ entry }: { entry: ListEntry }) {
  const { updateEntry } = usePantry();
  return (
    <li className="row row-cart">
      <label className="check">
        <input type="checkbox" checked onChange={() => updateEntry(entry.id, { checked: false })} />
        <span className="check-box" aria-hidden="true">
          <IconCheck size={18} />
        </span>
        <span className="row-name">{entry.name}</span>
      </label>
      <div className="cart-fields">
        <div className="stepper" role="group" aria-label={`Quantidade de ${entry.name}`}>
          <button
            type="button"
            aria-label="Menos"
            disabled={entry.qty <= 1}
            onClick={() => updateEntry(entry.id, { qty: Math.max(1, entry.qty - 1) })}
          >
            <IconMinus size={18} />
          </button>
          <QtyField value={entry.qty} min={1} label={`Quantidade de ${entry.name}`} onCommit={(n) => updateEntry(entry.id, { qty: n })} />
          <button type="button" aria-label="Mais" onClick={() => updateEntry(entry.id, { qty: entry.qty + 1 })}>
            <IconPlus size={18} />
          </button>
        </div>
        <label className="date-inline">
          <span className="sr-only">Validade de {entry.name}</span>
          <input
            type="date"
            className="input input-small"
            value={entry.expires ?? ""}
            onChange={(e) => updateEntry(entry.id, { expires: e.target.value || undefined })}
          />
        </label>
      </div>
    </li>
  );
}
