"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PLACES, daysUntil, expiryLabel, expiryTone, usePantry, type Item, type Place } from "@/lib/pantry";
import { Skeleton } from "@/components/shell";
import { QtyField } from "@/components/qty-field";
import { IconAlert, IconClock, IconMinus, IconPlus, IconSearch } from "@/components/icons";
import { JarArt } from "@/components/illustrations";
import { ItemIcon } from "@/components/item-icon";

const TODAY = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });

export default function PantryPage() {
  const { state, openSheet } = usePantry();
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<Place | "all">("all");

  const items = state?.items ?? [];
  const q = normalize(query.trim());
  const visible = useMemo(
    () =>
      items
        .filter((i) => (place === "all" || i.place === place) && (!q || normalize(i.name).includes(q)))
        .sort((a, b) => Number(a.qty === 0) - Number(b.qty === 0) || a.name.localeCompare(b.name, "pt-BR")),
    [items, place, q],
  );

  const inStock = items.filter((i) => i.qty > 0);
  const soon = inStock.filter((i) => i.expires && daysUntil(i.expires) <= 7).length;
  const low = items.filter((i) => i.qty === 0 || (i.min > 0 && i.qty <= i.min)).length;
  const listed = state?.list.filter((e) => !e.checked).length ?? 0;

  return (
    <>
      <header className="band">
        <div className="band-head">
          {/* state only exists after mount, so the date is read on the client, never at prerender */}
          <p className="band-eyebrow">{state ? capitalize(TODAY.format(new Date())) : "\u00a0"}</p>
          <h1 className="band-title">Despensa</h1>
        </div>
        {items.length > 0 && (
          <div className="search">
            <IconSearch size={20} />
            <label htmlFor="search" className="sr-only">
              Procurar na despensa
            </label>
            <input
              id="search"
              type="search"
              placeholder="Procurar na despensa"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
        )}
      </header>

      {state && items.length > 0 && (
        <section className="stats" aria-label="Resumo da casa">
          <ul className="stats-list">
            <Stat label="Em casa" n={inStock.length} />
            <Stat label="Vencem em 7 dias" n={soon} href="/vence" tone={soon > 0 ? "soon" : undefined} />
            <Stat label="Acabando ou acabou" n={low} href="/lista" />
            <Stat label="Na lista" n={listed} href="/lista" />
          </ul>
        </section>
      )}

      <div className="page">
        {!state ? (
          <Skeleton />
        ) : items.length === 0 ? (
          <div className="empty">
            <JarArt />
            <h2>A despensa está vazia</h2>
            <p>Comece pelo que tem na geladeira. Em cinco minutos a casa inteira entra aqui.</p>
            <button type="button" className="btn btn-primary" onClick={() => openSheet()}>
              <IconPlus size={18} /> Adicionar o primeiro item
            </button>
          </div>
        ) : (
          <>
            <div className="chips" role="radiogroup" aria-label="Filtrar por lugar">
              {[{ id: "all" as const, label: "Tudo" }, ...PLACES].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={place === p.id}
                  className="chip"
                  onClick={() => setPlace(p.id)}
                >
                  {p.label}
                  <span className="chip-count">
                    {p.id === "all" ? items.length : items.filter((i) => i.place === p.id).length}
                  </span>
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <div className="empty empty-small">
                <p>
                  {q ? (
                    <>Nada com “{query.trim()}” {place !== "all" && <>em {label(place)} </>}por aqui.</>
                  ) : (
                    <>Nada guardado em {label(place as Place)} ainda.</>
                  )}
                </p>
                <button type="button" className="btn btn-secondary" onClick={() => openSheet()}>
                  <IconPlus size={18} /> Adicionar item
                </button>
              </div>
            ) : (
              PLACES.filter((p) => place === "all" || p.id === place).map((p) => {
                const group = visible.filter((i) => i.place === p.id);
                if (!group.length) return null;
                return (
                  <section key={p.id} className="shelf" aria-labelledby={`shelf-${p.id}`}>
                    <h2 className="shelf-title" id={`shelf-${p.id}`}>
                      {p.label}
                      <span className="shelf-count">{group.length}</span>
                    </h2>
                    <ul className="rows">
                      {group.map((item) => (
                        <ItemRow key={item.id} item={item} />
                      ))}
                    </ul>
                  </section>
                );
              })
            )}
          </>
        )}
      </div>
    </>
  );
}

function Stat({ label, n, href, tone }: { label: string; n: number; href?: string; tone?: "soon" }) {
  const body = (
    <>
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {tone && <IconClock size={18} />}
        {n} <small>{n === 1 ? "item" : "itens"}</small>
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <Link href={href} className="stat" data-tone={tone}>
          {body}
        </Link>
      ) : (
        <div className="stat">{body}</div>
      )}
    </li>
  );
}

function ItemRow({ item }: { item: Item }) {
  const { state, openSheet, consume, adjust, setQty } = usePantry();
  const tone = item.qty > 0 ? expiryTone(item.expires) : undefined;
  const listed = state?.list.some((e) => e.itemId === item.id && !e.checked);
  const out = item.qty === 0;
  const low = !out && item.min > 0 && item.qty <= item.min;
  const stock = out ? "Acabou" : low ? "Acabando" : "Tem em casa";

  return (
    <li className="row row-item" data-out={out || undefined}>
      <span className="thumb">
        <ItemIcon name={item.name} section={item.section} />
      </span>
      <button type="button" className="row-main" onClick={() => openSheet(item)}>
        <span className="row-name">{item.name}</span>
        <span className="row-sub">{item.section}</span>
      </button>
      <div className="row-cells">
        <p className="cell" data-quiet={!item.expires || out || undefined}>
          <span className="cell-label">Validade</span>
          {item.expires && !out ? (
            <span className="expiry" data-tone={tone}>
              {tone !== "ok" && (tone === "late" ? <IconAlert size={14} /> : <IconClock size={14} />)}
              {expiryLabel(item.expires)}
            </span>
          ) : (
            <span className="cell-none">sem data</span>
          )}
        </p>
        <p className="cell" data-quiet={(!out && !low) || undefined}>
          <span className="cell-label">Estoque</span>
          <span>
            {stock}
            {listed && <span className="tag">na lista</span>}
          </span>
        </p>
      </div>
      <div className="stepper" role="group" aria-label={`Quantidade de ${item.name}`}>
        <button type="button" aria-label={`Usar 1 ${item.unit} de ${item.name}`} onClick={() => consume(item.id)} disabled={item.qty <= 0}>
          <IconMinus size={18} />
        </button>
        <QtyField value={item.qty} unit={item.unit} label={`Quantidade de ${item.name}`} onCommit={(n) => setQty(item.id, n)} />
        <button type="button" aria-label={`Mais 1 ${item.unit} de ${item.name}`} onClick={() => adjust(item.id, 1)}>
          <IconPlus size={18} />
        </button>
      </div>
    </li>
  );
}

const normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const label = (p: Place) => PLACES.find((x) => x.id === p)!.label.toLowerCase();
