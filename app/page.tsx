"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, Building2, Calculator as CalculatorIcon, ChevronLeft, ChevronRight, CircleHelp, FileBarChart, FlaskConical, LayoutDashboard, Menu, Settings as SettingsIcon, TrendingUp, Users, X } from "lucide-react";
import { Calculator, Contribution, Hourly, StaffDetails } from "../components/calculators";
import { EditCompany, Editor } from "../components/editor";
import { Finance } from "../components/finance";
import { Overview } from "../components/overview";
import { Reports, Settings } from "../components/reports";
import { Scenarios } from "../components/scenarios";
import { Button } from "../components/ui/button";
import { createDemo } from "../data/demo";
import { download } from "../data/export";
import { localRepository, type Workspace } from "../data/repository";
import { business } from "../domain/engine";
import { emptyCompany, type Company } from "../domain/model";

const nav = [
  ["Dashboard",LayoutDashboard,"Ihre betriebswirtschaftlichen Kennzahlen im Überblick"],
  ["Mein Unternehmen",Building2,"Stammdaten, Angebote, Kosten und Monatspläne"],
  ["Kalkulation",CalculatorIcon,"Stundensätze, Preise, Deckungsbeiträge und Gewinnschwellen"],
  ["Finanzen",TrendingUp,"Rentabilität, Zielumsätze und Kostenstruktur"],
  ["Personal",Users,"Arbeitgeberkosten, Kapazität und Neueinstellungen"],
  ["Simulation",FlaskConical,"Entscheidungen berechnen und Szenarien vergleichen"],
  ["Berichte",FileBarChart,"Unternehmensauswertung, Nachweise und Datenexport"],
  ["Einstellungen",SettingsIcon,"Berechnungsparameter und Unternehmensdaten importieren"]
] as const;
type Page = typeof nav[number][0];
const areaTitles:Record<Page,string>={Dashboard:"Unternehmenscockpit","Mein Unternehmen":"Mein Unternehmen",Kalkulation:"Kalkulation",Finanzen:"Finanzen",Personal:"Personal",Simulation:"Simulation",Berichte:"Berichte",Einstellungen:"Einstellungen"};

export default function Home() {
  const [page,setPage]=useState<Page>("Dashboard");
  const [workspace,setWorkspace]=useState<Workspace>("demo");
  const [company,setCompany]=useState<Company|null>(null);
  const [error,setError]=useState("");
  const [collapsed,setCollapsed]=useState(false);
  const [mobile,setMobile]=useState(false);
  const [month,setMonth]=useState(0);
  const [calc,setCalc]=useState<"hourly"|"pricing"|"break">("hourly");
  const [help,setHelp]=useState(false);

  useEffect(()=>{
    let current=true;
    async function load(){
      try{
        const repo=localRepository(window.localStorage);
        let data=await repo.load(workspace);
        if(!data){data=workspace==="demo"?createDemo():emptyCompany();await repo.save(workspace,data);}
        if(current)setCompany(data);
      }catch(error){if(current)setError("Browserdaten konnten nicht geladen werden. "+String(error));}
    }
    void load();
    return ()=>{current=false;};
  },[workspace]);
  const plan=useMemo(()=>company?business(company):null,[company]);
  const save=async(data:Company)=>{
    await localRepository(window.localStorage).save(workspace,data);
    setCompany(data);
  };
  function switchWorkspace(value:Workspace){
    if(value===workspace)return;
    setError("");setCompany(null);setWorkspace(value);
  }
  const description=nav.find(item=>item[0]===page)?.[2];
  return <div className="layout min-h-screen md:flex">
    {mobile&&<button type="button" className="fixed inset-0 z-30 bg-slate-950/30 md:hidden" aria-label="Menü schließen" onClick={()=>setMobile(false)}/>}
    <aside className={("fixed inset-y-0 left-0 z-40 flex h-dvh flex-col border-r border-[#e1e8eb] bg-white md:sticky md:top-0 ")+(mobile?"flex ":"hidden md:flex ")+(collapsed?"w-[72px]":"w-[228px]")}>
      <div className="flex h-[73px] items-center gap-2.5 px-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#0b746b] text-white"><TrendingUp size={21}/></span>{!collapsed&&<div><div className="text-[17px] font-bold tracking-tight">BusinessMetrics</div><div className="text-[10px] font-medium text-slate-500">Unternehmensplanung</div></div>}
      </div>
      <nav className="flex-1 space-y-1 px-2.5 pt-4" aria-label="Hauptnavigation">{nav.map(([label,Icon])=><button type="button" key={label} title={label} aria-label={label} aria-current={page===label?"page":undefined} onClick={()=>{setPage(label);setMobile(false);setHelp(false);}} className={"flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium "+(page===label?"bg-[#e9f5f2] text-[#096c62]":"text-[#4b5c6a] hover:bg-slate-50")+(collapsed?" justify-center":"")}><Icon size={17} className="shrink-0"/>{!collapsed&&label}</button>)}</nav>
      <div className="border-t border-slate-100 p-3"><Button className="w-full justify-start text-slate-600" variant="ghost" aria-label={collapsed?"Sidebar ausklappen":"Sidebar einklappen"} onClick={()=>setCollapsed(!collapsed)}>{collapsed?<ChevronRight size={16}/>:<><ChevronLeft size={16}/> Einklappen</>}</Button></div>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="flex min-h-[65px] flex-wrap items-center justify-between gap-2 border-b border-[#e1e8eb] bg-white px-4 py-2 md:px-7">
        <div className="flex items-center gap-3"><Button className="md:hidden" variant="ghost" aria-label="Menü öffnen" onClick={()=>{setCollapsed(false);setMobile(true);}}><Menu size={19}/></Button><div className="hidden text-sm font-semibold text-slate-600 sm:block">{page}</div></div>
        <div className="flex items-center gap-2"><label className="block"><span className="sr-only">Datensatz</span><select className="min-w-36" value={workspace} onChange={event=>switchWorkspace(event.target.value as Workspace)}><option value="demo">Demo-Unternehmen</option><option value="own">Eigene Unternehmensdaten</option></select></label><Button variant="ghost" aria-label="Hilfe" onClick={()=>setHelp(!help)}>{help?<X size={18}/>:<CircleHelp size={18}/>}</Button></div>
      </header>
      <main className="mx-auto max-w-[1510px] px-4 py-6 md:px-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 text-[11px] font-semibold uppercase tracking-[.13em] text-[#14776e]">{company?.name??"BusinessMetrics"}</p><h1 className="text-[2rem] font-bold leading-tight">{areaTitles[page]}</h1><p className="mt-1 text-sm text-slate-600">{description}</p></div>
        {page==="Dashboard"&&company&&<div className="no-print flex gap-2"><Button variant="outline" onClick={()=>download("businessmetrics.json",JSON.stringify(company,null,2),"application/json")}><ArrowDownToLine size={15}/> Exportieren</Button><Button onClick={()=>setPage("Simulation")}><FlaskConical size={15}/> Szenario simulieren</Button></div>}</div>
        {help&&<div role="status" className="mb-4 rounded-lg border border-teal-100 bg-teal-50 p-4 text-sm">Wählen Sie Demo-Unternehmen oder eigene Daten. Pflegen Sie Stammdaten und Pläne unter Mein Unternehmen. Ein Gedankenstrich kennzeichnet fehlende Voraussetzungen oder einen nicht definierten Kennzahlenwert.</div>}
        {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {!company&&!error&&<p role="status" className="text-sm text-slate-600">Unternehmensdaten werden geladen …</p>}
        {company&&plan&&<div key={workspace+":"+company.id} className="space-y-4">
          {page==="Dashboard"&&<Overview company={company} plan={plan} month={month} setMonth={setMonth}/>}
          {page==="Mein Unternehmen"&&<><EditCompany company={company} save={save}/>{(["offers","costs","revenue","costPlan"] as const).map(kind=><Editor key={kind} kind={kind} company={company} save={save}/>)}</>}
          {page==="Kalkulation"&&<><div className="no-print flex flex-wrap gap-2">{([["hourly","Stundensatz"],["pricing","Preis & Deckungsbeitrag"],["break","Break-even"]] as const).map(([key,label])=><Button key={key} variant={calc===key?"default":"outline"} onClick={()=>setCalc(key)}>{label}</Button>)}</div>{calc==="hourly"?<Hourly plan={plan}/>:<Calculator key={calc} mode={calc} company={company} plan={plan} save={save}/>} {calc==="pricing"&&<Contribution company={company} plan={plan}/>}</>}
          {page==="Finanzen"&&<Finance company={company} plan={plan}/>}
          {page==="Personal"&&<><Editor kind="employees" company={company} save={save}/><StaffDetails company={company} plan={plan}/><Calculator mode="hire" company={company} plan={plan} save={save}/></>}
          {page==="Simulation"&&<><Scenarios company={company} save={save}/><Calculator mode="increase" company={company} plan={plan} save={save}/></>}
          {page==="Berichte"&&<Reports company={company} plan={plan}/>}
          {page==="Einstellungen"&&<Settings company={company} save={save}/>}
        </div>}
      </main>
    </div>
  </div>;
}
