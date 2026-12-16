import { expect,it } from "vitest";
import { createDemo } from "./demo";
import { csvReport } from "./export";
import { importCompany,localRepository } from "./repository";

it("validiert Importversion und Referenzen und erhält getrennte Datensätze",async()=>{
  const data = new Map<string,string>();
  const storage:Storage={get length(){return data.size;},key:index=>[...data.keys()][index]??null,getItem:key=>data.get(key)??null,setItem:(key,value)=>{data.set(key,value);},removeItem:key=>{data.delete(key);},clear:()=>data.clear()};
  const repo=localRepository(storage);
  const demo=createDemo();
  await repo.save("demo",demo);
  expect(await repo.load("own")).toBeNull();
  expect(await repo.load("demo")).toEqual(demo);
  expect(()=>importCompany(JSON.stringify({...demo,version:2}))).toThrow();
  expect(()=>importCompany(JSON.stringify({...demo,offers:[]}))).toThrow();
  expect(()=>importCompany(JSON.stringify({...demo,costPlan:[...demo.costPlan,...demo.costPlan]}))).toThrow();
});
it("exportiert Modell, Eingaben, Ergebnisse und Szenarien und entschärft CSV-Formeln",()=>{
  const report=csvReport({...createDemo(),name:"=1+1"});
  expect(report).toContain('"\'=1+1"');
  expect(report).toContain('"1.0.0"');
  expect(report).toContain('"Szenario Δ absolut"');
  expect(report).toContain('"Eingabe"');
  expect(report).toContain('"Ergebnis"');
});
