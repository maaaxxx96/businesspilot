"use client";
import { useState } from "react";
import { business, compare } from "../domain/engine";
import { adjustments, newScenario, scenario, type Company, type Scenario } from "../domain/model";
import { adjustmentLabels, display } from "./format";
import { definitions, type Metric } from "./overview";
import { normalized } from "./editor";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function ScenarioTable({company,variants=company.scenarios,reference}:{company:Company;variants?:Scenario[];reference?:Scenario}) {
  const base=business(company,reference);
  const simulations=variants.map(entry=>({entry,calc:business(company,entry)}));
  const rows=[...(Object.keys(definitions) as Metric[]).map(key=>({label:definitions[key][0],unit:definitions[key][2],base:base.annual[key],read:(item:typeof base)=>item.annual[key]})),...(["available","productive","billable"] as const).map((key,i)=>({label:["Verfügbare Stunden","Produktive Stunden","Abrechenbare Stunden"][i],unit:"hours" as const,base:base.capacity[key],read:(item:typeof base)=>item.capacity[key]}))];
  return <div className="overflow-auto"><table><thead><tr><th>Kennzahl</th><th>{reference?.name??"Plan"}</th>{simulations.map(({entry})=><th key={entry.id}>{entry.name}<br/>Wert · Δ absolut · Δ relativ</th>)}</tr></thead><tbody>
    {rows.map(row=><tr key={row.label}><td>{row.label}</td><td>{display(row.base,row.unit)}</td>{simulations.map(({entry,calc})=>{const value=row.read(calc),delta=compare(row.base,value);return <td key={entry.id}>{display(value,row.unit)} · {row.unit==="percent" && delta.absolute!==null ? display(delta.absolute.times(100),"number")+" Pp." : display(delta.absolute,row.unit)} · {display(delta.percent,"percent")}</td>;})}</tr>)}
  </tbody></table></div>;
}
export function Scenarios({company,save}:{company:Company;save:(data:Company)=>Promise<void>}) {
  const [draft,setDraft]=useState<Scenario>(()=>newScenario());
  const [message,setMessage]=useState("");
  const [remove,setRemove]=useState(false);
  const [referenceId,setReferenceId]=useState("");
  const parsed=scenario.safeParse({...draft,...Object.fromEntries(adjustments.map(key=>[key,normalized(draft[key])]))});
  const update=async(next:Company)=>{try{await save(next);setMessage("Szenarien gespeichert.");}catch(error){setMessage(String(error));}};
  return <div className="space-y-4"><Card><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-semibold">Unternehmenssimulation</h2><label>Gespeichertes Szenario<select value={company.scenarios.some(s=>s.id===draft.id)?draft.id:""} onChange={event=>{setDraft(company.scenarios.find(s=>s.id===event.target.value)??newScenario());setRemove(false);setMessage("");}}><option value="">Neues Szenario</option>{company.scenarios.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label></div>
    <p className="my-3 text-sm text-slate-500">Änderungen in Prozent gegenüber dem Plan. Die Personalzahl kann rechnerisch anteilig sein. Die Auslastung ist auf 100 % begrenzt. Absatz und Arbeitskapazität werden separat geplant.</p>
    <form onSubmit={event=>{event.preventDefault();if(!parsed.success)return;const next=parsed.data;void update({...company,scenarios:company.scenarios.some(s=>s.id===next.id)?company.scenarios.map(s=>s.id===next.id?next:s):[...company.scenarios,next]});}}>
      <div className="grid gap-3 md:grid-cols-3"><label>Szenarioname<input required value={draft.name} onChange={event=>setDraft({...draft,name:event.target.value})}/></label>
        {adjustments.map(key=><label key={key}>{adjustmentLabels[key]} (%)<input required inputMode="decimal" value={draft[key]} onChange={event=>setDraft({...draft,[key]:event.target.value})}/></label>)}</div>
      <div className="mt-4 flex flex-wrap gap-2"><Button type="submit" disabled={!parsed.success}>Szenario speichern</Button><Button variant="outline" onClick={()=>{setDraft(newScenario());setRemove(false);}}>Neu</Button>{company.scenarios.some(s=>s.id===draft.id)&&<Button variant="outline" onClick={()=>setRemove(true)}>Szenario löschen</Button>}</div>
    </form>
    {remove&&<div className="mt-3 flex gap-2"><Button variant="danger" onClick={async()=>{await update({...company,scenarios:company.scenarios.filter(s=>s.id!==draft.id)});setDraft(newScenario());setRemove(false);}}>Löschen bestätigen</Button><Button variant="outline" onClick={()=>setRemove(false)}>Abbrechen</Button></div>}
    {!parsed.success&&<p role="alert" className="mt-3 text-sm text-red-700">Name und vollständige numerische Änderungen ab −100 % eingeben.</p>}{message&&<p role="status" className="mt-3 text-sm">{message}</p>}
  </Card>{parsed.success&&<Card><h2 className="mb-2 font-semibold">Live-Vorschau</h2><ScenarioTable company={company} variants={[parsed.data]}/></Card>}
  <Card><h2 className="mb-2 font-semibold">Gespeicherte Szenarien vergleichen</h2><p className="mb-3 text-sm text-slate-500">Relative Abweichung = absolute Differenz ÷ Betrag des Referenzwerts. Bei einem Referenzwert von 0 bleibt sie offen.</p><label className="mb-3 max-w-xs">Vergleichsbasis<select value={referenceId} onChange={event=>setReferenceId(event.target.value)}><option value="">Plan</option>{company.scenarios.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><ScenarioTable company={company} reference={company.scenarios.find(s=>s.id===referenceId)}/></Card></div>;
}
