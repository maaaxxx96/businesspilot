"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { companySchema, type Company } from "../domain/model";
import { months } from "./format";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

type Collection = "offers" | "employees" | "costs" | "revenue" | "costPlan";
type Field = {key:string;label:string;initial:string;options?:[string,string][];integer?:boolean};
const name:Field={key:"name",label:"Bezeichnung",initial:""};
const field=(key:string,label:string,initial="0"):Field=>({key,label,initial});
const month:Field={key:"month",label:"Monat",initial:"1",options:months.map((label,i)=>[String(i+1),label]),integer:true};
const titles:Record<Collection,string>={offers:"Produkte & Dienstleistungen",employees:"Mitarbeiter",costs:"Kostenpositionen",revenue:"Umsatzplanung",costPlan:"Individuelle Monatskosten"};
function fields(kind:Collection,c:Company):Field[]{
  if(kind==="offers")return [name,{key:"type",label:"Typ",initial:"Dienstleistung",options:[["Dienstleistung","Dienstleistung"],["Produkt","Produkt"]]},field("price","Nettoverkaufspreis (€)"),field("unitCost","Variable Stückkosten (€)")];
  if(kind==="employees")return [name,field("salary","Bruttogehalt je Monat (€)"),field("rate","Arbeitgeberquote (0–1)"),field("bonus","Sonderzahlungen je Jahr (€)"),field("other","Sonstige Kosten je Jahr (€)"),field("workdays","Arbeitstage vor Abzügen"),field("dailyHours","Stunden je Arbeitstag"),field("vacation","Urlaubstage"),field("holidays","Feiertage"),field("sickness","Krankheitstage"),field("internal","Nicht abrechenbarer Tätigkeitsanteil (0–1)"),field("utilization","Auslastung (0–1)")];
  if(kind==="costs")return [name,{key:"type",label:"Kostentyp",initial:"Fixkosten",options:[["Fixkosten","Fixkosten"],["Variable Kosten","Variable Kosten"]]},field("category","Kostenart","Sonstiges"),field("monthly","Standard je Monat (€)")];
  if(kind==="revenue")return [name,month,{key:"offerId",label:"Angebot",initial:c.offers[0]?.id??"",options:c.offers.map(row=>[row.id,row.name])},field("quantity","Menge")];
  return [name,month,{key:"costId",label:"Kostenposition",initial:c.costs[0]?.id??"",options:c.costs.map(row=>[row.id,row.name])},field("value","Monatsbetrag (€)")];
}
export function normalized(value:string) {return value.trim().replace(",",".");}
export function EditCompany({company,save}:{company:Company;save:(value:Company)=>Promise<void>}) {
  const [values,setValues]=useState({name:company.name,location:company.location,year:String(company.year)});
  const [message,setMessage]=useState("");
  return <Card><h2 className="mb-4 font-semibold">Stammdaten</h2><form onSubmit={async event=>{event.preventDefault();try{await save({...company,...values,year:Number(values.year)});setMessage("Stammdaten gespeichert.");}catch(error){setMessage(String(error));}}}><div className="grid gap-3 md:grid-cols-3">
    {([["name","Unternehmensname"],["location","Standort"],["year","Planjahr"]] as const).map(([key,label])=><label key={key}>{label}<input required={key!=="location"} value={values[key]} onChange={event=>setValues({...values,[key]:event.target.value})}/></label>)}
  </div><div className="mt-4 flex items-center gap-3"><Button type="submit">Stammdaten speichern</Button><span role="status" className="text-sm">{message}</span></div></form></Card>;
}
export function Editor({company,kind,save}:{company:Company;kind:Collection;save:(value:Company)=>Promise<void>}) {
  const columns=fields(kind,company);
  const [form,setForm]=useState<Record<string,string>|null>(null);
  const [deleting,setDeleting]=useState<string|null>(null);
  const [message,setMessage]=useState("");
  const setup=(row?:Company[Collection][number])=>{setMessage(""); const data=row ? Object.fromEntries(Object.entries(row).map(([key,value])=>[key,String(value)])) : {id:crypto.randomUUID(),...Object.fromEntries(columns.map(col=>[col.key,col.initial]))};setForm(data);};
  const rows=company[kind];
  const persist=async(next:unknown) => {
    try {await save(companySchema.parse(next));setForm(null);setDeleting(null);setMessage("Gespeichert.");}catch(error){setMessage(error instanceof Error ? error.message : String(error));}
  };
  return <Card>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{titles[kind]}</h2><Button variant="outline" onClick={()=>setup()} disabled={columns.some(col=>col.options?.length===0)}><Plus size={15}/> Eintrag anlegen</Button></div>
    {columns.some(col=>col.options?.length===0)&&<p className="text-sm text-slate-500">Legen Sie zuerst die verknüpfte Position an.</p>}
    {form&&<form className="my-4 rounded-lg border border-teal-100 bg-teal-50/40 p-4" onSubmit={event=>{event.preventDefault();const record=Object.fromEntries(Object.entries(form).map(([key,value])=>{const column=columns.find(col=>col.key===key);return [key,column?.integer ? Number(value) : column && key!=="name" && key!=="category" && !column.options ? normalized(value) : value];}));const updated=rows.some(row=>row.id===form.id)?rows.map(row=>row.id===form.id?record:row):[...rows,record];void persist({...company,[kind]:updated});}}>
      <div className="grid gap-3 md:grid-cols-3">{columns.map(col=><label key={col.key}>{col.label}{col.options?<select value={form[col.key]} onChange={event=>setForm({...form,[col.key]:event.target.value})}>{col.options.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>:<input required value={form[col.key]} onChange={event=>setForm({...form,[col.key]:event.target.value})}/>}</label>)}</div>
      <div className="mt-4 flex gap-2"><Button type="submit">Eintrag speichern</Button><Button variant="outline" onClick={()=>setForm(null)}>Abbrechen</Button></div>
    </form>}
    {deleting && <div role="alert" className="my-3 flex flex-wrap items-center gap-2 rounded-lg bg-red-50 p-3 text-sm">Eintrag {kind==="offers"||kind==="costs" ? "und zugehörige Monatsplanzeilen " : ""}löschen?
      <Button variant="danger" onClick={()=>{const next={...company,[kind]:rows.filter(row=>row.id!==deleting)};if(kind==="offers")next.revenue=next.revenue.filter(row=>row.offerId!==deleting);if(kind==="costs")next.costPlan=next.costPlan.filter(row=>row.costId!==deleting);void persist(next);}}>Löschen bestätigen</Button>
      <Button variant="outline" onClick={()=>setDeleting(null)}>Abbrechen</Button></div>}
    {message && <p role="status" className="mb-2 whitespace-pre-wrap break-words text-sm text-slate-700">{message}</p>}
    {rows.length===0 ? <p className="py-2 text-sm text-slate-500">Noch keine Einträge.</p>:<div className="max-h-96 overflow-auto"><table><thead><tr>{columns.map(col=><th key={col.key}>{col.label}</th>)}<th>Aktionen</th></tr></thead><tbody>
      {[...rows].sort((a,b)=>"month" in a && "month" in b?a.month-b.month:0).map(row=><tr key={row.id}>{columns.map(col=>{const value=String(row[col.key as keyof typeof row]);return <td key={col.key}>{col.options?.find(option=>option[0]===value)?.[1]??(col.key==="name"||col.key==="category"?value:value.replace(".",","))}</td>;})}<td><div className="flex gap-1"><Button variant="ghost" title={row.name+" bearbeiten"} aria-label={row.name+" bearbeiten"} onClick={()=>setup(row)}><Pencil size={14}/></Button><Button variant="ghost" title={row.name+" löschen"} aria-label={row.name+" löschen"} onClick={()=>setDeleting(row.id)}><Trash2 size={14}/></Button></div></td></tr>)}
    </tbody></table></div>}
  </Card>;
}
