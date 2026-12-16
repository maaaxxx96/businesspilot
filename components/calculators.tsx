"use client";
import { useState } from "react";
import type Decimal from "decimal.js";
import { business, breakEven, d, decimalText, hire, MODEL_VERSION, personnel, priceChange, pricing } from "../domain/engine";
import { type Company } from "../domain/model";
import { normalized } from "./editor";
import { display, type Unit } from "./format";
import { BreakChart, MetricRow } from "./overview";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

type Output = Record<string,Decimal|null>;
type Description = [string,Unit?];
const f=(label:string,unit:Unit="money"):Description=>[label,unit];
const spec = {
  pricing:{title:"Preiskalkulation & Deckungsbeitrag",description:"Zielpreis = Selbstkosten ÷ (1 − Zielmarge). Aufschlag bezieht sich auf Selbstkosten, Marge auf Umsatz. Der Gesamtdeckungsbeitrag folgt der eingegebenen Absatzmenge.",fields:{price:"Verkaufspreis (€)",cost:"Variable Stückkosten (€)",overhead:"Gemeinkosten je Einheit (€)",margin:"Zielmarge (0–1)",quantity:"Absatzmenge"},labels:{own:f("Selbstkosten"),variable:f("Variable Stückkosten"),overhead:f("Gemeinkostenanteil"),floor:f("Mindestverkaufspreis"),target:f("Zielverkaufspreis"),markup:f("Gewinnaufschlag","percent"),margin:f("Gewinnmarge","percent"),contribution:f("Deckungsbeitrag je Einheit"),contributionRate:f("Deckungsbeitragsquote","percent"),total:f("Gesamtdeckungsbeitrag"),result:f("Ergebnisbeitrag")},run:(v:Record<string,string>)=>pricing(v.price,v.cost,v.overhead,v.margin,v.quantity)},
  break:{title:"Break-even-Analyse je Angebot",description:"Break-even-Menge = fixe Kosten ÷ Deckungsbeitrag je Einheit. Die angezeigte Menge ist kontinuierlich.",fields:{price:"Verkaufspreis (€)",cost:"Variable Stückkosten (€)",fixed:"Zugeordnete Fixkosten inkl. Personal (€)",quantity:"Aktuelle Absatzmenge"},labels:{units:f("Break-even-Menge","number"),revenue:f("Break-even-Umsatz"),distance:f("Abstand zur Gewinnschwelle"),buffer:f("Sicherheitsmarge zum aktuellen Umsatz","percent")},run:(v:Record<string,string>)=>breakEven(v.price,v.cost,v.fixed,v.quantity)},
  hire:{title:"Wirtschaftlichkeit einer Neueinstellung",description:"Erforderliche Stunden = zusätzliche Jahreskosten ÷ Verrechnungssatz. Alle Eingaben beziehen sich auf dieselbe neue Stelle.",fields:{staff:"Zusätzliche Arbeitgeberkosten je Jahr (€)",overhead:"Zusätzliche Gemeinkosten je Jahr (€)",hours:"Produktive Jahresstunden",load:"Erwartete Auslastung (0–1)",price:"Verrechnungssatz (€)"},labels:{staff:f("Zusätzliche Personalkosten"),fixed:f("Zusätzliche Gemeinkosten"),revenue:f("Erwarteter zusätzlicher Umsatz"),required:f("Erforderliche abrechenbare Stunden","hours"),floor:f("Mindestverrechnungssatz"),breakEvenLoad:f("Break-even-Auslastung","percent"),result:f("Zusätzlicher Ergebnisbeitrag")},run:(v:Record<string,string>)=>hire(v.staff,v.overhead,v.hours,v.load,v.price)},
  increase:{title:"Preiserhöhungssimulator",description:"Maximaler Absatzrückgang hält bei unveränderten Stückkosten den bisherigen Gesamtdeckungsbeitrag. Bei konstanten Fixkosten entspricht die Deckungsbeitragsänderung der Ergebnisänderung.",fields:{price:"Bisheriger Verkaufspreis (€)",cost:"Variable Stückkosten (€)",quantity:"Bisherige Absatzmenge",pricePct:"Preisänderung (%)",qtyPct:"Absatzänderung (%)"},labels:{newPrice:f("Neuer Preis"),newQuantity:f("Neue Menge","number"),revenue:f("Neuer Umsatz"),contribution:f("Neuer Deckungsbeitrag"),revenueChange:f("Umsatzänderung"),contributionChange:f("Deckungsbeitragsänderung"),resultChange:f("Ergebnisänderung"),tolerance:f("Tolerierbarer Absatzrückgang","percent")},run:(v:Record<string,string>)=>priceChange(v.price,v.cost,v.quantity,v.pricePct,v.qtyPct)}
};
type Mode=keyof typeof spec;
export function Calculator({company,plan,mode,save}:{company:Company;plan:ReturnType<typeof business>;mode:Mode;save:(data:Company)=>Promise<void>}) {
  const definition=spec[mode];
  const [values,setValues]=useState<Record<string,string>>({});
  const [result,setResult]=useState<{values:Output;inputs:Record<string,string>}|null>(null);
  const [status,setStatus]=useState("");
  const fill=(id:string)=>{const offer=company.offers.find(row=>row.id===id);if(!offer)return;const quantity=plan.lines.filter(row=>row.offerId===id).reduce((total,row)=>total.plus(row.quantity),d(0));setValues({...values,price:offer.price,cost:offer.unitCost,quantity:quantity.toFixed()});setResult(null);};
  return <Card><h2 className="font-semibold">{definition.title}</h2><p className="mb-4 mt-1 text-sm text-slate-500">{definition.description}</p>
    {mode!=="hire" && <label className="mb-4 max-w-md">Werte aus einem Angebot übernehmen<select defaultValue="" onChange={event=>fill(event.target.value)}><option value="">Angebot wählen</option>{company.offers.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>}
    {mode==="hire" && <label className="mb-4 max-w-md">Werte eines Mitarbeiterprofils übernehmen<select defaultValue="" onChange={event=>{const row=company.employees.find(e=>e.id===event.target.value);if(!row)return;const p=personnel(row);setValues({...values,staff:p.total.toDecimalPlaces(8).toFixed(),hours:p.productive.toDecimalPlaces(8).toFixed(),load:row.utilization});setResult(null);}}><option value="">Profil wählen</option>{company.employees.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>}
    <form onSubmit={event=>{event.preventDefault();try{const inputs=Object.fromEntries(Object.keys(definition.fields).map(key=>[key,normalized(values[key]??"")]));setResult({inputs,values:definition.run(inputs)});setStatus("");}catch(error){setStatus(error instanceof Error ? error.message : "Eingaben prüfen.");setResult(null);}}}>
      <div className="grid gap-3 md:grid-cols-3">{Object.entries(definition.fields).map(([key,label])=><label key={key}>{label}<input required inputMode="decimal" value={values[key]??""} onChange={event=>{setValues({...values,[key]:event.target.value});setResult(null);}}/></label>)}</div>
      <Button type="submit" className="mt-4">Berechnen</Button>
    </form>
    {status&&<p role="status" className="mt-3 whitespace-pre-wrap break-words text-sm">{status}</p>}
    {result&&<div className="mt-4"><div className="grid gap-x-6 md:grid-cols-2">{Object.entries(definition.labels as Record<string,Description>).map(([key,[label,unit]])=><MetricRow key={key} label={label} value={display(result.values[key],unit)}/>)}</div>
    {mode==="break"&&<div className="mt-4"><BreakChart base={d(result.inputs.price).times(result.inputs.quantity).toNumber()} threshold={result.values.revenue?.toNumber()??null} fixed={Number(result.inputs.fixed)} variableRatio={Number(result.inputs.price)>0?Number(result.inputs.cost)/Number(result.inputs.price):null}/></div>}
    <Button className="mt-4" variant="outline" onClick={async()=>{try{await save({...company,results:[...company.results,{id:crypto.randomUUID(),module:definition.title,modelVersion:MODEL_VERSION,inputs:Object.fromEntries(Object.entries(result.inputs).map(([key,value])=>[(definition.fields as Record<string,string>)[key],value])),values:Object.fromEntries(Object.entries(result.values).map(([key,value])=>[(definition.labels as Record<string,Description>)[key][0],decimalText(value,(definition.labels as Record<string,Description>)[key][1]==="percent"?8:2)]))}]});setStatus("Berechnungsnachweis gespeichert. Quoten werden als Dezimalwerte archiviert.");}catch(error){setStatus(String(error));}}}>Berechnungsnachweis speichern</Button></div>}
  </Card>;
}

export function Hourly({plan}:{plan:ReturnType<typeof business>}) {
  const h=plan.hourly;
  const rows:[string,Decimal|null,Unit?][]=[["Verfügbare Stunden",h.available,"hours"],["Produktive Stunden",h.productive,"hours"],["Abrechenbare Stunden",h.billable,"hours"],["Personalkosten je abrechenbarer Stunde",h.personnel],["Gemeinkosten je abrechenbarer Stunde",h.overhead],["Stundensatz zur Deckung der festen Kosten",h.floor],["Kostendeckender Stundensatz inkl. variablem Kostenanteil",h.minimum===null||h.billable.isZero()?null:h.minimum.div(h.billable)],["Zielstundensatz inkl. variablem Kostenanteil",h.target],["Mindestumsatz",h.minimum],["Zielumsatz",h.targetRevenue]];
  return <Card><h2 className="font-semibold">Stundensatzkalkulation</h2><p className="mb-3 mt-1 text-sm text-slate-500">Verfügbare Zeit nach Urlaub, Feiertagen und Krankheit × Anteil produktiver Tätigkeiten × Auslastung.</p><div className="grid gap-x-6 md:grid-cols-2">{rows.map(([label,value,unit])=><MetricRow key={label} label={label} value={display(value,unit)}/>)}</div></Card>;
}
export function Contribution({company,plan}:{company:Company;plan:ReturnType<typeof business>}) {
  return <Card><h2 className="mb-3 font-semibold">Deckungsbeiträge aus der Umsatzplanung</h2><div className="overflow-auto"><table><thead><tr>{["Angebot","Menge","Umsatz","DB / Einheit","DB-Quote","Jahresdeckungsbeitrag"].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>
    {company.offers.map(offer=>{const lines=plan.lines.filter(row=>row.offerId===offer.id);const totals=lines.reduce((acc,row)=>({quantity:acc.quantity.plus(row.quantity),revenue:acc.revenue.plus(row.revenue),contribution:acc.contribution.plus(row.contribution)}),{quantity:d(0),revenue:d(0),contribution:d(0)});const unit=d(offer.price).minus(offer.unitCost);return <tr key={offer.id}><td>{offer.name}</td><td>{display(totals.quantity,"number")}</td><td>{display(totals.revenue)}</td><td>{display(unit)}</td><td>{display(d(offer.price).gt(0)?unit.div(offer.price):null,"percent")}</td><td>{display(totals.contribution)}</td></tr>;})}
    </tbody></table></div><p className="mt-3 text-xs text-slate-500">Angebotsdeckungsbeiträge enthalten Stückkosten. Übergreifende variable Kosten fließen in den Unternehmensdeckungsbeitrag ein. Der Ergebnisbeitrag je Angebot kann mit einem eingegebenen Gemeinkostenanteil berechnet werden.</p></Card>;
}
export function StaffDetails({company,plan}:{company:Company;plan:ReturnType<typeof business>}) {
  return <Card><h2 className="mb-2 font-semibold">Personalkostenrechner</h2><p className="mb-3 text-sm text-slate-500">Die individuell erfasste Arbeitgeberquote gilt für Jahresbrutto und Sonderzahlungen. Sonstige Personalkosten werden jährlich addiert. Die Werte dienen der Unternehmensplanung.</p>
  <div className="overflow-auto"><table><thead><tr>{["Mitarbeiter","Monatsbrutto","Jahresbrutto","AG-Nebenkosten","Sonderzahlungen","Sonstige","Arbeitgeberkosten","Je Arbeitsstunde","Je produktiver Stunde"].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{plan.staff.map((row,index)=><tr key={company.employees[index].id}><td>{company.employees[index].name}</td>{[row.monthly,row.gross,row.employer,row.bonus,row.other,row.total,row.hourly,row.productiveHourly].map((value,i)=><td key={i}>{display(value)}</td>)}</tr>)}</tbody></table></div></Card>;
}
