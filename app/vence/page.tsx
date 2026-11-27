"use client";

import { PLACES, daysUntil, expiryLabel, usePantry, type Item } from "@/lib/pantry";
import { Skeleton, fmtQty } from "@/components/shell";
import { PotArt } from "@/components/illustrations";
import { ItemIcon } from "@/components/item-icon";

const HORIZON = 21;

const GROUPS: { label: string; test: (n: number) => boolean }[] = [
  { label: "Já venceu", test: (n) => n < 0 },
  { label: "Hoje", test: (n) => n === 0 },
  { label: "Amanhã", test: (n) => n === 1 },
  { label: "Esta semana", test: (n) => n >= 2 && n <= 7 },
  { label: "Próximas semanas", test: (n) => n > 7 && n <= HORIZON },
];

export default function ExpiringPage() {
  const { state } = usePantry();
  const items = (state?.items ?? [])
    .filter((i) => i.qty > 0 && i.expires && daysUntil(i.expires) <= HORIZON)
    .sort((a, b) => a.expires!.localeCompare(b.expires!));

  const urgent = items.filter((i) => daysUntil(i.expires!) <= 1).length;

  return (
    <>
      <header className="band band-compact">
        <div className="band-head">
          <h1 className="band-title">Vence logo</h1>
          {state && (
            <p className="band-summary">
              {items.length === 0
                ? "Nada vencendo nas próximas três semanas."
                : urgent > 0
                  ? `${urgent === 1 ? "1 item pede" : `${urgent} itens pedem`} atenção até amanhã.`
                  : "Nada urgente. Dá para planejar com calma."}
            </p>
          )}
        </div>
      </header>

      <div className="page">
        {!state ? (
          <Skeleton rows={4} />
        ) : items.length === 0 ? (
          <div className="empty">
            <PotArt />
            <h2>Tudo em dia</h2>
            <p>Quando algo estiver perto de vencer, aparece aqui com antecedência. Coloque a validade ao guardar os itens.</p>
          </div>
        ) : (
          GROUPS.map((g) => {
            const group = items.filter((i) => g.test(daysUntil(i.expires!)));
            if (!group.length) return null;
            return (
              <section key={g.label} className="shelf" aria-label={g.label}>
                <h2 className="shelf-title shelf-title-time" data-late={g.label === "Já venceu" || undefined}>
                  {g.label}
                  <span className="shelf-count">{group.length}</span>
                </h2>
                <ul className="rows">
                  {group.map((i) => (
                    <ExpiringRow key={i.id} item={i} />
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </div>
    </>
  );
}

function ExpiringRow({ item }: { item: Item }) {
  const { consume, finish, openSheet } = usePantry();
  const late = daysUntil(item.expires!) < 0;
  const place = PLACES.find((p) => p.id === item.place)!.label;
  return (
    <li className="row row-expiring">
      <span className="thumb">
        <ItemIcon name={item.name} section={item.section} />
      </span>
      <button type="button" className="row-main" onClick={() => openSheet(item)}>
        <span className="row-name">{item.name}</span>
        <span className="row-meta">
          <span className="expiry" data-tone={late ? "late" : undefined}>
            {expiryLabel(item.expires!)}
          </span>
          <span>
            {fmtQty(item.qty)} {item.unit} · {place}
          </span>
        </span>
      </button>
      <div className="row-actions">
        {item.qty > 1 && !late && (
          <button type="button" className="btn btn-small btn-secondary" onClick={() => consume(item.id)}>
            Usei 1
          </button>
        )}
        {!late && (
          <button type="button" className="btn btn-small btn-secondary" onClick={() => finish(item.id, "used")}>
            {item.qty > 1 ? "Usei tudo" : "Usei"}
          </button>
        )}
        <button type="button" className="btn btn-small btn-quiet" onClick={() => finish(item.id, "discarded")}>
          Joguei fora
        </button>
      </div>
    </li>
  );
}
