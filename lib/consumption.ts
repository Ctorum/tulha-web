import { send } from "./api";

export type Period = "week" | "month";

export type Bucket = { start: string; end: string; used: number; discarded: number };
export type TopItem = {
  name: string;
  section: string;
  unit: string;
  used_count: number;
  discarded_count: number;
  used_amount: number;
  discarded_amount: number;
};
export type Consumption = {
  period: Period;
  buckets: Bucket[];
  top: TopItem[];
  totals: { used: number; discarded: number };
};

export const DEFAULT_COUNT: Record<Period, number> = { week: 8, month: 6 };

export const fetchConsumption = (period: Period, count: number) =>
  send<Consumption>("GET", `/consumption?period=${period}&count=${count}`);
