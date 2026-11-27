"use client";

import { useEffect, useId, useState } from "react";
import { DEFAULT_COUNT, fetchConsumption, type Bucket, type Consumption, type Period, type TopItem } from "@/lib/consumption";
import { Skeleton, fmtQty } from "@/components/shell";
import { BasketArt } from "@/components/illustrations";
import { ItemIcon } from "@/components/item-icon";

const PERIODS: { id: Period; label: string }[] = [
  { id: "week", label: "Semana" },
  { id: "month", label: "Mês" },
];

const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const month = (d: Date) => d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

function shortLabel(b: Bucket, period: Period) {
  const d = parse(b.start);
  return period === "week" ? `${d.getDate()} ${month(d)}` : month(d);
}
function longLabel(b: Bucket, period: Period) {
  const d = parse(b.start);
  return period === "week"
    ? `semana de ${d.getDate()} ${month(d)}`
    : d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

const itens = (n: number) => `${n} ${n === 1 ? "item" : "itens"}`;

function summary(buckets: Bucket[], period: Period) {
  const cur = buckets[buckets.length - 1];
  const prev = buckets[buckets.length - 2];
  if (!cur) return "";
  const now = period === "week" ? "Nesta semana" : "Neste mês";
  const before = period === "week" ? "Na semana anterior" : "No mês anterior";
  const head =
    cur.used + cur.discarded === 0
      ? `${now} a casa ainda não registrou usos nem descartes.`
      : `${now} a casa usou ${itens(cur.used)} e jogou fora ${cur.discarded}.`;
  if (!prev) return head;
  const tail =
    prev.used + prev.discarded === 0
      ? ` ${before} não teve registros.`
      : ` ${before} foram ${prev.used} ${prev.used === 1 ? "usado" : "usados"} e ${prev.discarded} ${prev.discarded === 1 ? "jogado" : "jogados"} fora.`;
  return head + tail;
}

export default function ConsumptionPage() {
  const [period, setPeriod] = useState<Period>("week");
  const [data, setData] = useState<Consumption | null>(null);
  const [error, setError] = useState(false);
  const [tries, setTries] = useState(0);
  const groupId = useId();

  useEffect(() => {
    let live = true;
    setData(null);
    setError(false);
    fetchConsumption(period, DEFAULT_COUNT[period])
      .then((d) => live && setData(d))
      .catch((e) => live && (console.warn("consumo", e), setError(true)));
    return () => {
      live = false;
    };
  }, [period, tries]);

  const empty = data && data.totals.used + data.totals.discarded === 0 && data.top.length === 0;
  const span = period === "week" ? `${DEFAULT_COUNT.week} semanas` : `${DEFAULT_COUNT.month} meses`;

  return (
    <>
      <header className="band band-compact">
        <div className="band-head">
          <h1 className="band-title">Consumo</h1>
          {data && !empty && <p className="band-summary">{summary(data.buckets, period)}</p>}
        </div>
        <div className="places" role="radiogroup" aria-label="Período">
          {PERIODS.map((p) => (
            <label key={p.id} className="place">
              <input type="radio" name={groupId} value={p.id} checked={period === p.id} onChange={() => setPeriod(p.id)} />
              <span>{p.label}</span>
            </label>
          ))}
        </div>
      </header>

      <div className="page">
        {error ? (
          <div className="empty" role="alert">
            <BasketArt />
            <h2>Não consegui buscar o consumo</h2>
            <p>Parece que a conexão falhou. Confira a internet e tente de novo.</p>
            <button type="button" className="btn btn-primary" onClick={() => setTries((t) => t + 1)}>
              Tentar de novo
            </button>
          </div>
        ) : !data ? (
          <Skeleton rows={5} />
        ) : empty ? (
          <div className="empty">
            <BasketArt />
            <h2>Ainda sem consumo para mostrar</h2>
            <p>O consumo aparece conforme a casa usa e joga fora itens da despensa. Use o botão &ldquo;Usei&rdquo; ou &ldquo;Joguei fora&rdquo; nos itens e volte aqui.</p>
          </div>
        ) : (
          <>
            <Chart buckets={data.buckets} period={period} />
            <div className="consumo-lists">
              <TopList title="Mais usados" kind="used" top={data.top} span={span} />
              <TopList title="Mais jogados fora" kind="discarded" top={data.top} span={span} />
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Chart({ buckets, period }: { buckets: Bucket[]; period: Period }) {
  const max = Math.max(1, ...buckets.flatMap((b) => [b.used, b.discarded]));
  const last = buckets.length - 1;
  return (
    <figure className="chart">
      <figcaption className="chart-legend">
        <span>
          <i className="swatch" data-kind="used" aria-hidden="true" />
          Usados
        </span>
        <span>
          <i className="swatch" data-kind="discarded" aria-hidden="true" />
          Jogados fora
        </span>
      </figcaption>
      <div className="chart-plot" aria-hidden="true">
        {buckets.map((b, i) => (
          <div key={b.start} className="chart-col" data-now={i === last || undefined} title={`${longLabel(b, period)}: ${b.used} usados, ${b.discarded} jogados fora`}>
            <div className="chart-bars">
              {(["used", "discarded"] as const).map((k) => (
                <div key={k} className="chart-bar" data-kind={k} style={{ "--h": `${(b[k] / max) * 100}%` } as React.CSSProperties}>
                  <span>{b[k]}</span>
                </div>
              ))}
            </div>
            <span className="chart-label">{shortLabel(b, period)}</span>
          </div>
        ))}
      </div>
      <div className="sr-only">
      <table>
        <caption>Itens usados e jogados fora por {period === "week" ? "semana" : "mês"}</caption>
        <thead>
          <tr>
            <th scope="col">Período</th>
            <th scope="col">Usados</th>
            <th scope="col">Jogados fora</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((b, i) => (
            <tr key={b.start}>
              <th scope="row">
                {longLabel(b, period)}
                {i === last ? " (atual)" : ""}
              </th>
              <td>{b.used}</td>
              <td>{b.discarded}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}

function TopList({ title, kind, top, span }: { title: string; kind: "used" | "discarded"; top: TopItem[]; span: string }) {
  const rows = top
    .filter((t) => t[`${kind}_count`] > 0)
    .sort((a, b) => b[`${kind}_count`] - a[`${kind}_count`] || b[`${kind}_amount`] - a[`${kind}_amount`])
    .slice(0, 5);
  return (
    <section className="shelf" aria-label={title}>
      <h2 className="shelf-title" data-late={kind === "discarded" || undefined}>
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="row-sub consumo-none">{kind === "used" ? "Nada usado" : "Nada jogado fora"} nas últimas {span}.</p>
      ) : (
        <ul className="rows">
          {rows.map((t) => {
            const n = t[`${kind}_count`];
            return (
              <li key={t.name} className="row">
                <span className="thumb">
                  <ItemIcon name={t.name} section={t.section} />
                </span>
                <div className="row-main">
                  <span className="row-name">{t.name}</span>
                  <span className="row-meta">{n === 1 ? "1 vez" : `${n} vezes`}</span>
                </div>
                <span className="row-amount">
                  {fmtQty(t[`${kind}_amount`])} {t.unit}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
