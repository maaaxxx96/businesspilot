import type Decimal from "decimal.js";
export const months = Array.from({length:12},(_,i)=>new Intl.DateTimeFormat("de-DE",{month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(2026,i,1))));
export type Unit = "money" | "number" | "percent" | "hours";
export function display(value: Decimal | number | null, unit: Unit = "money", digits = 2) {
  if (value === null) return "—";
  const places = unit === "percent" ? digits + 2 : digits;
  const number = typeof value === "number" ? value : value.toDecimalPlaces(places).toNumber();
  return new Intl.NumberFormat("de-DE",{style:unit === "money" ? "currency" : unit === "percent" ? "percent" : "decimal",currency:"EUR",maximumFractionDigits:digits,minimumFractionDigits:unit === "money" ? digits : 0}).format(number)+(unit === "hours" ? " h" : "");
}
export const adjustmentLabels = {price:"Verkaufspreise",quantity:"Absatzmengen",headcount:"Mitarbeiterzahl",payroll:"Personalkosten je Stelle",productive:"Produktive Arbeitsstunden",utilization:"Auslastung",fixed:"Fixkosten",variable:"Variable Kosten"};
