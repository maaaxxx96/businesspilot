"use client";
import { business, d } from "../domain/engine";
import { type Company } from "../domain/model";
import { display, months } from "./format";
import { Card } from "./ui/card";
import { ChartCard, MetricRow, BreakChart } from "./overview";

export function Finance({plan,company}:{plan:ReturnType<typeof business>;company:Company}) {
  const {annual,monthly}=plan;
  return <div className="space-y-4">
    <Card><h2 className="mb-3 font-semibold">Rentabilitätsplanung · {company.year}</h2><div className="overflow-auto"><table><thead><tr>{["Zeitraum","Umsatz","Variabel","Deckungsbeitrag","Fixkosten","Personal","Ergebnis","Rendite"].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>
      {[...monthly,annual].map((row,i)=><tr key={i} className={i===12?"bg-teal-50 font-semibold":""}><td>{months[i]??"Jahr"}</td>{[row.revenue,row.variable,row.contribution,row.fixed,row.payroll,row.result].map((value,index)=><td key={index}>{display(value)}</td>)}<td>{display(row.margin,"percent")}</td></tr>)}
    </tbody></table></div></Card>
    <div className="grid gap-4 lg:grid-cols-2"><Card><h2 className="mb-2 font-semibold">Mindestumsatz & Zielgewinn</h2>
      {[["Kostendeckender Umsatz",annual.minimum],["Umsatz für Zielgewinn",annual.profitTarget],["Umsatz für Zielrendite",annual.marginTarget]].map(([label,value])=><div key={String(label)}><MetricRow label={String(label)+" · Jahr"} value={display(typeof value==="string"?null:value)}/><MetricRow label={String(label)+" · Ø Monat"} value={display(typeof value==="string"?null:value?.div(12)??null)}/></div>)}
      <p className="mt-3 text-xs text-slate-500">Der Jahresmix gilt als konstant. Zielgewinn und Zielrendite werden in den Einstellungen gepflegt.</p>
    </Card><ChartCard title="Break-even im Unternehmensmix"><BreakChart base={annual.revenue.toNumber()} threshold={annual.minimum?.toNumber()??null} fixed={annual.fixed.plus(annual.payroll).toNumber()} variableRatio={annual.revenue.gt(0)?annual.variable.div(annual.revenue).toNumber():null}/></ChartCard></div>
    <Card><h2 className="mb-3 font-semibold">Kostenstrukturanalyse</h2><div className="overflow-auto"><table><thead><tr>{["Kostenart","Typ","Ø Monat","Jahr","Anteil"].map(text=><th key={text}>{text}</th>)}</tr></thead><tbody>
      {[...plan.costs.map(row=>({id:row.id,name:row.category+" · "+row.name,type:row.type,value:row.values.reduce((total,x)=>total.plus(x),d(0))})),{id:"units",name:"Verkaufsabhängige Stückkosten",type:"Variable Kosten",value:plan.lines.reduce((total,row)=>total.plus(row.variable),d(0))},{id:"staff",name:"Arbeitgeberkosten",type:"Personalkosten",value:annual.payroll}].map(row=><tr key={row.id}><td>{row.name}</td><td>{row.type}</td><td>{display(row.value.div(12))}</td><td>{display(row.value)}</td><td>{display(annual.costs.gt(0)?row.value.div(annual.costs):null,"percent")}</td></tr>)}
    </tbody></table></div><p className="mt-3 text-xs text-slate-500">Monatliche Werte stehen in der Rentabilitätsplanung. Einsparungen lassen sich über Fix- und variable Kostenänderungen unter Simulation vergleichen.</p></Card>
  </div>;
}
