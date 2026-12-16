import type { Company } from "../domain/model";
import { business, compare, MODEL_VERSION } from "../domain/engine";
export const assumptions = [
  "Planwerte in EUR netto; Betrachtung vor Steuern.",
  "Personalkosten werden jährlich berechnet und gleichmäßig auf zwölf Monate verteilt.",
  "Die Zielumsatzrechnung unterstellt einen konstanten Absatzmix und eine konstante variable Kostenquote.",
  "Monatliche Kostenplanwerte ersetzen den Standardbetrag derselben Position.",
  "Absatz und Kapazität werden unabhängig geplant; Szenarien begrenzen die Auslastung auf 100 %.",
  "Leere Berechnungsergebnisse kennzeichnen fehlende oder mathematisch nicht bestimmbare Werte."
];
function csvCell(value:string) {
  const safe=/^[\s\uFEFF]*[=+@-]/.test(value)&&!/^-\d+(?:[.,]\d+)?$/.test(value)?"'"+value:value;
  return '"'+safe.replaceAll('"','""')+'"';
}
export function csvReport(company:Company) {
  const rows:string[][]=[["Bereich","Datensatz","Feld","Wert"],["Modell",company.name,"Version",MODEL_VERSION]];
  assumptions.forEach((value,i)=>rows.push(["Annahme",String(i+1),"Beschreibung",value]));
  Object.entries(company).forEach(([key,value])=>{
    const entries=Array.isArray(value)?value:[value];
    entries.forEach((entry,index)=>{
      if(entry&&typeof entry==="object")Object.entries(entry).forEach(([field,item])=>rows.push(["Eingabe",key+"/"+index,field,item===null?"":typeof item==="object"?JSON.stringify(item):String(item)]));
      else rows.push(["Eingabe",key,"Wert",String(entry??"")]);
    });
  });
  const plan=business(company);
  [plan.annual,...plan.monthly].forEach((item,index)=>Object.entries(item).forEach(([key,value])=>rows.push(["Ergebnis",index?String(index):"Jahr",key,value?.toFixed()??""])));
  company.scenarios.forEach(entry=>{
    const variant=business(company,entry);
    Object.entries(variant.annual).forEach(([field,value])=>{
      const delta=compare(plan.annual[field as keyof typeof plan.annual],value);
      rows.push(["Szenario",entry.name,field,value?.toFixed()??""],["Szenario Δ absolut",entry.name,field,delta.absolute?.toFixed()??""],["Szenario Δ relativ",entry.name,field,delta.percent?.toFixed()??""]);
    });
  });
  return "\uFEFF"+rows.map(row=>row.map(csvCell).join(";")).join("\r\n");
}
export function download(name:string,content:string,type:string) {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const link=document.createElement("a");
  link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
