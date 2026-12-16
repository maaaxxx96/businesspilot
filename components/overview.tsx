"use client";
import { ArrowDownRight, ArrowUpRight, CircleHelp, Coins, Gauge, Landmark, Users, Wallet } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { business, d } from "../domain/engine";
import type { Company } from "../domain/model";
import { Card } from "./ui/card";
import { display, months, type Unit } from "./format";

const palette = ["#087e72","#162d46","#56b8a9","#aabac7"];
export const definitions = {
  revenue:["Jahresumsatz","Nettoerlöse aus der Absatzplanung","money"],
  costs:["Gesamtkosten","Summe aus Fixkosten, variablen Kosten und Personalkosten","money"],
  result:["Betriebsergebnis","Umsatz abzüglich Gesamtkosten vor Steuern","money"],
  margin:["Umsatzrendite","Betriebsergebnis vor Steuern geteilt durch Umsatz","percent"],
  fixed:["Fixkosten","Planbare Kosten ohne gesondert berechnetes Personal","money"],
  variable:["Variable Kosten","Variable Stückkosten und separat geplante variable Kosten","money"],
  payroll:["Personalkosten","Bruttoentgelte und modellierte Arbeitgeberkosten","money"],
  payrollRatio:["Personalkostenquote","Personalkosten geteilt durch Umsatz","percent"],
  contribution:["Deckungsbeitrag","Umsatz abzüglich variabler Kosten","money"],
  contributionRate:["Deckungsbeitragsquote","Deckungsbeitrag geteilt durch Umsatz","percent"],
  minimum:["Break-even-Umsatz","Fixkosten und Personal geteilt durch die positive Deckungsbeitragsquote","money"],
  profitTarget:["Zielumsatz","Erforderlicher Umsatz für den eingestellten Jahreszielgewinn","money"],
  marginTarget:["Umsatz für Zielrendite","Fixe Kosten geteilt durch die Differenz aus Deckungsbeitragsquote und Zielrendite","money"],
  headcount:["Anzahl Mitarbeiter","Erfasste Beschäftigte. Szenarien zeigen rechnerische Stellen.","number"],
  perEmployee:["Umsatz je Mitarbeiter","Jahresumsatz geteilt durch die Mitarbeiterzahl","money"]
} as const;
export type Metric = keyof typeof definitions;
const icons = [Wallet,Coins,Landmark,Gauge];
export function Overview({ company, plan, month, setMonth }: {company:Company;plan:ReturnType<typeof business>;month:number;setMonth:(month:number)=>void}) {
  const { annual,monthly } = plan;
  const chart = monthly.map((row,index)=>({month:months[index],Umsatz:row.revenue.toNumber(),Kosten:row.costs.toNumber(),Ergebnis:row.result.toNumber()}));
  const keys:Metric[] = ["revenue","costs","result","margin"];
  const costRows = [{name:"Personal",value:annual.payroll.toNumber()},{name:"Fixkosten",value:annual.fixed.toNumber()},{name:"Variabel",value:annual.variable.toNumber()}];
  const revenueRows = company.offers.map(offer=>({name:offer.name,value:plan.lines.filter(row=>row.offerId===offer.id).reduce((total,row)=>total+row.revenue.toNumber(),0)}));
  const scenarioRows = [{name:"Plan",Ergebnis:annual.result.toNumber()},...company.scenarios.map(s=>({name:s.name,Ergebnis:business(company,s).annual.result.toNumber()}))];
  return <div className="space-y-5">
    {company.fictional && <div className="flex items-center gap-2 rounded-lg border border-[#cde8e2] bg-[#edfaf6] px-4 py-2.5 text-sm text-[#185e54]"><span className="h-2 w-2 rounded-full bg-[#087e72]"/> Fiktive Beispieldaten · Dienstleistungsunternehmen</div>}
    {!plan.data.revenue && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Die Umsatzplanung ist leer. Erfassen Sie Absatzmengen unter Mein Unternehmen.</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {keys.map((key,index)=>{ const [label,definition,unit]=definitions[key];const Icon=icons[index];return <Card key={key} className="p-4">
        <div className="mb-4 flex items-center justify-between"><span className="grid size-9 place-items-center rounded-lg bg-[#edf6f5] text-[#087e72]"><Icon size={17}/></span><abbr title={definition} aria-label={definition}><CircleHelp size={15} className="text-slate-400"/></abbr></div>
        <p className="text-sm text-slate-600">{label}</p><p className="mt-1 text-[1.65rem] font-bold tabular-nums tracking-tight">{display(annual[key],unit,unit==="money"?0:1)}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">{key==="result" && (annual.result.isNegative() ? <ArrowDownRight size={14} className="text-red-700"/> : <ArrowUpRight size={14} className="text-teal-700"/>)}{key==="result" ? "Vor Steuern" : "Planjahr "+company.year}</p>
      </Card>;})}
    </div>
    <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
      <ChartCard title="Umsatz & Kosten" description="Monatliche Entwicklung im Planjahr">
        <ResponsiveContainer width="100%" height={260}><AreaChart data={chart} margin={{top:8,right:10,bottom:0,left:3}}>
          <defs><linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#0d9382" stopOpacity={.2}/><stop offset="1" stopColor="#0d9382" stopOpacity={.015}/></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="#e8eef0"/><XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11}/><YAxis tickFormatter={shortMoney} tickLine={false} axisLine={false} fontSize={11}/><Tooltip formatter={currencyTooltip}/><Legend iconType="circle"/><Area type="monotone" dataKey="Umsatz" stroke={palette[0]} strokeWidth={2.5} fill="url(#revenue-fill)"/><Area type="monotone" dataKey="Kosten" stroke={palette[1]} strokeWidth={2} fill="transparent"/>
        </AreaChart></ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Kostenstruktur" description="Verteilung der jährlichen Gesamtkosten"><Donut rows={costRows}/></ChartCard>
    </div>
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-base font-semibold"><Users size={17} className="text-teal-700"/> Weitere Kennzahlen</h2><label className="flex items-center gap-2">Monat<select value={month} onChange={event=>setMonth(Number(event.target.value))}>{months.map((label,index)=><option key={label} value={index}>{label}</option>)}</select></label></div>
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <MetricRow label="Monatsumsatz" help="Umsatz des ausgewählten Planmonats" value={display(monthly[month].revenue)}/>
        <MetricRow label="Mindestumsatz" help="Kostendeckender Jahresumsatz; entspricht dem Break-even-Umsatz" value={display(annual.minimum)}/>
        {(Object.keys(definitions) as Metric[]).filter(key=>!keys.includes(key)).map(key=><MetricRow key={key} label={definitions[key][0]} help={definitions[key][1]} value={display(annual[key],definitions[key][2])}/>)}
      </div>
    </Card>
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard title="Ergebnisentwicklung"><ResponsiveContainer width="100%" height={220}><BarChart data={chart}><CartesianGrid vertical={false} stroke="#e8eef0"/><XAxis dataKey="month" fontSize={11}/><YAxis tickFormatter={shortMoney} fontSize={11}/><ReferenceLine y={0} stroke="#aabac7"/><Tooltip formatter={currencyTooltip}/><Bar dataKey="Ergebnis" fill={palette[0]} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="Umsatzstruktur"><Donut rows={revenueRows}/></ChartCard>
      <ChartCard title="Break-even-Analyse"><BreakChart base={annual.revenue.toNumber()} threshold={annual.minimum?.toNumber() ?? null} fixed={annual.fixed.plus(annual.payroll).toNumber()} variableRatio={annual.revenue.gt(0)?annual.variable.div(annual.revenue).toNumber():null}/></ChartCard>
      <ChartCard title="Plan-Szenario-Vergleich"><ResponsiveContainer width="100%" height={235}><BarChart data={scenarioRows}><CartesianGrid vertical={false} stroke="#e8eef0"/><XAxis dataKey="name" fontSize={10}/><YAxis tickFormatter={shortMoney} fontSize={11}/><Tooltip formatter={currencyTooltip}/><Bar dataKey="Ergebnis" fill={palette[0]} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></ChartCard>
    </div>
  </div>;
}
export function MetricRow({label,help,value}:{label:string;help?:string;value:string}) {
  return <div className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 text-sm"><span title={help} className="text-slate-600">{label}</span><strong className="whitespace-nowrap tabular-nums">{value}</strong></div>;
}
export function ChartCard({title,description,children}:{title:string;description?:string;children:React.ReactNode}) {
  return <Card><h2 className="text-base font-semibold">{title}</h2>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}<div className="mt-4 min-w-0">{children}</div></Card>;
}
function shortMoney(value:number) { return new Intl.NumberFormat("de-DE",{notation:"compact",maximumFractionDigits:1}).format(value)+" €"; }
const currencyTooltip = (value:unknown) => typeof value === "number" ? display(value) : "—";
function Donut({rows}:{rows:{name:string;value:number}[]}) {
  const total=rows.reduce((sum,row)=>sum+row.value,0);
  if (!total) return <p className="p-8 text-center text-sm text-slate-500">Keine Beträge im Plan.</p>;
  return <><div className="relative"><ResponsiveContainer width="100%" height={175}><PieChart><Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={78} paddingAngle={3} stroke="none">{rows.map((row,index)=><Cell key={row.name+index} fill={palette[index%palette.length]}/>)}</Pie><Tooltip formatter={currencyTooltip}/></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 grid place-content-center text-center"><strong>{shortMoney(total)}</strong><span className="text-xs text-slate-500">Gesamt</span></div></div><ul className="space-y-2">{rows.map((row,index)=><li className="flex items-center gap-2 text-xs" key={row.name+index}><span className="size-2 rounded-full" style={{background:palette[index%palette.length]}}/>{row.name}<span className="ml-auto font-semibold">{display(d(row.value).div(total),"percent",1)}</span></li>)}</ul></>;
}
export function BreakChart({base,threshold,fixed,variableRatio}:{base:number;threshold:number|null;fixed:number;variableRatio:number|null}) {
  if (variableRatio === null) return <p className="p-6 text-sm text-slate-500">Für dieses Diagramm wird eine positive Umsatzbasis benötigt.</p>;
  const max=Math.max(1,base,(threshold??0)*1.25);
  const x = [...new Set([0,max/4,max/2,max*.75,max,...(threshold===null?[]:[threshold])])].sort((a,b)=>a-b);
  return <ResponsiveContainer width="100%" height={235}><LineChart data={x.map(value=>({x:value,Umsatz:value,Gesamtkosten:fixed+value*variableRatio}))}>
    <CartesianGrid vertical={false} stroke="#e8eef0"/><XAxis dataKey="x" type="number" domain={[0,max]} tickFormatter={shortMoney} fontSize={10}/><YAxis tickFormatter={shortMoney} fontSize={10}/><Tooltip formatter={currencyTooltip} labelFormatter={value=>display(Number(value))}/><Legend/>{threshold!==null&&<ReferenceLine x={threshold} stroke="#b65c15" strokeDasharray="4 3" label={{value:"Gewinnschwelle",fontSize:10,position:"insideTopRight"}}/>}<Line dataKey="Umsatz" stroke={palette[0]} dot={false}/><Line dataKey="Gesamtkosten" stroke={palette[1]} dot={false}/>
  </LineChart></ResponsiveContainer>;
}
export const asUnit = (unit:Unit) => unit;
