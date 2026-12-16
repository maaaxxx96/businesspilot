"use client";
import { useState } from "react";
import { FileDown, Printer } from "lucide-react";
import { assumptions, csvReport, download } from "../data/export";
import { importCompany } from "../data/repository";
import { business, MODEL_VERSION } from "../domain/engine";
import { type Company } from "../domain/model";
import { normalized } from "./editor";
import { Finance } from "./finance";
import { ScenarioTable } from "./scenarios";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function Reports({company,plan}:{company:Company;plan:ReturnType<typeof business>}) {
  const source={Stammdaten:{id:company.id,name:company.name,location:company.location,year:company.year,fictional:company.fictional},Angebote:company.offers,Personal:company.employees,Kosten:company.costs,Umsatzplanung:company.revenue,Kostenplanung:company.costPlan,Szenarien:company.scenarios,Zielvorgaben:company.parameters};
  return <div className="space-y-4"><Card className="print-card"><h2 className="text-xl font-semibold">Unternehmensauswertung · {company.year}</h2><p className="text-sm text-slate-600">{company.name} · Modell {MODEL_VERSION}{company.fictional?" · Fiktive Beispieldaten":""}</p>
    <div className="no-print my-4 flex flex-wrap gap-2"><Button onClick={()=>window.print()}><Printer size={16}/> Drucken</Button><Button variant="outline" onClick={()=>download("businessmetrics-bericht.csv",csvReport(company),"text/csv;charset=utf-8")}><FileDown size={16}/> CSV exportieren</Button><Button variant="outline" onClick={()=>download("businessmetrics.json",JSON.stringify(company,null,2),"application/json")}><FileDown size={16}/> JSON exportieren</Button></div>
    <h3 className="mt-4 font-semibold">Modellannahmen</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{assumptions.map(item=><li key={item}>{item}</li>)}</ul>
  </Card><Finance plan={plan} company={company}/><Card><h2 className="mb-3 font-semibold">Szenariovergleich</h2><ScenarioTable company={company}/></Card>
  <Card><h2 className="mb-3 font-semibold">Eingabedaten</h2>{Object.entries(source).map(([label,rows])=><details open key={label} className="mb-2"><summary>{label}</summary><div className="overflow-auto"><table><tbody>{(Array.isArray(rows)?rows:[rows]).map((row,i)=><tr key={i}><td className="whitespace-normal break-all">{Object.entries(row).map(([key,value])=>key+" = "+(value??"—")).join(" · ")}</td></tr>)}</tbody></table></div></details>)}</Card>
  <Card><h2 className="mb-3 font-semibold">Gespeicherte Berechnungsnachweise</h2>{company.results.length===0&&<p className="text-sm text-slate-500">Keine Berechnungsnachweise gespeichert.</p>}{company.results.map(row=><details open key={row.id} className="mb-3"><summary>{row.module} · Modell {row.modelVersion}</summary><p className="mt-2 text-sm">Eingaben: {Object.entries(row.inputs).map(([key,value])=>key+" = "+value).join(" · ")}</p><p className="mt-1 text-sm">Ergebnisse: {Object.entries(row.values).map(([key,value])=>key+" = "+(value??"—")).join(" · ")}</p></details>)}</Card></div>;
}
export function Settings({company,save}:{company:Company;save:(data:Company)=>Promise<void>}) {
  const [profit,setProfit]=useState(company.parameters.profit??"");
  const [margin,setMargin]=useState(company.parameters.margin??"");
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState<Company|null>(null);
  return <div className="space-y-4"><Card><h2 className="mb-3 font-semibold">Planungsparameter</h2><form onSubmit={async event=>{event.preventDefault();try{await save({...company,parameters:{...company.parameters,profit:normalized(profit)||null,margin:normalized(margin)||null}});setMessage("Zielwerte gespeichert.");}catch(error){setMessage(String(error));}}}><div className="grid gap-3 md:grid-cols-2"><label>Jahreszielgewinn (€)<input inputMode="decimal" value={profit} onChange={event=>setProfit(event.target.value)} placeholder="Kein Ziel vorgegeben"/></label><label>Zielrendite (0–1)<input inputMode="decimal" value={margin} onChange={event=>setMargin(event.target.value)} placeholder="Kein Ziel vorgegeben"/></label></div><Button className="mt-3" type="submit">Zielwerte speichern</Button></form></Card>
  <Card><h2 className="mb-2 font-semibold">Browserdaten importieren</h2><p className="mb-3 text-sm text-slate-600">Eine BusinessMetrics-JSON-Datei ersetzt nach Bestätigung den aktuell gewählten Datensatz.</p><label>JSON-Datei<input type="file" accept=".json,application/json" onChange={async event=>{const file=event.target.files?.[0];event.target.value="";setPending(null);if(!file)return;try{setPending(importCompany(await file.text()));setMessage("");}catch(error){setMessage("Import fehlgeschlagen: "+String(error));}}}/></label>{pending&&<div className="mt-3 flex flex-wrap items-center gap-2 text-sm">„{company.name}“ durch „{pending.name}“ ersetzen?<Button onClick={async()=>{try{await save(pending);setProfit(pending.parameters.profit??"");setMargin(pending.parameters.margin??"");setPending(null);setMessage("Import gespeichert.");}catch(error){setMessage(String(error));}}}>Import bestätigen</Button><Button variant="outline" onClick={()=>setPending(null)}>Abbrechen</Button></div>}</Card>
  {message&&<p role="status" className="whitespace-pre-wrap break-words text-sm">{message}</p>}</div>;
}
