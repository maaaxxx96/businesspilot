import { describe, expect, it } from "vitest";
import { business, breakEven, compare, d, decimalText, hire, personnel, priceChange, pricing } from "./engine";
import { emptyCompany, newScenario } from "./model";

const person = {id:crypto.randomUUID(),name:"Test",salary:"3000",rate:"0.2",bonus:"1000",other:"600",workdays:"250",dailyHours:"8",vacation:"30",holidays:"10",sickness:"10",internal:"0.25",utilization:"0.8"};
const fixture = () => {
  const c = emptyCompany();
  const id = crypto.randomUUID();
  c.offers.push({id,name:"Beratung",type:"Dienstleistung",price:"100",unitCost:"20"});
  c.revenue.push({id:crypto.randomUUID(),name:"Januar",offerId:id,month:1,quantity:"1000"});
  c.employees.push(person);
  c.costs.push({id:crypto.randomUUID(),name:"Miete",type:"Fixkosten",category:"Raum",monthly:"1000"});
  c.parameters.profit = "20000";
  c.parameters.margin = "0.2";
  return c;
};
describe("Unabhängige Referenzrechnungen", () => {
  it("verrechnet Abwesenheit und Auslastung einmal", () => {
    const p = personnel(person);
    expect([p.available,p.productive,p.billable,p.employer,p.total].map(x=>x.toNumber())).toEqual([1600,1200,960,7400,45000]);
    expect(decimalText(p.productiveHourly)).toBe("37.50");
    expect(() => personnel({...person, holidays:"300"})).toThrow();
  });
  it("berechnet Stundensatz, Mindestumsatz, Zielgewinn und Zielrendite", () => {
    const {hourly,annual} = business(fixture());
    expect(decimalText(hourly.floor)).toBe("59.38");
    expect(decimalText(annual.minimum)).toBe("71250.00");
    expect(decimalText(annual.profitTarget)).toBe("96250.00");
    expect(decimalText(annual.marginTarget)).toBe("95000.00");
  });
  it("unterscheidet Aufschlag, Marge und Deckungsbeitrag", () => {
    const p = pricing("100","40","40","0.25","10");
    expect([p.own,p.markup,p.margin,p.contribution,p.total,p.result].map(x=>x?.toNumber())).toEqual([80,0.25,0.2,60,600,200]);
    expect(decimalText(p.target)).toBe("106.67");
    expect(pricing("0","0","0","0","0").margin).toBeNull();
    expect(() => pricing("100","40","40","1","10")).toThrow();
    expect(() => pricing("","40","40","0","10")).toThrow();
  });
  it("berechnet die Gewinnschwelle und deren negativen Abstand", () => {
    const result = breakEven("100","20","8000","50");
    expect([result.units,result.revenue,result.distance,result.buffer].map(x=>x?.toNumber())).toEqual([100,10000,-5000,-1]);
    expect(breakEven("20","20","8000","0").units).toBeNull();
  });
  it("berechnet Neueinstellung inklusive Deckungslücke", () => {
    const result = hire("60000","10000","1000","0.6","100");
    expect([result.revenue,result.required,result.breakEvenLoad,result.result].map(x=>x?.toNumber())).toEqual([60000,700,0.7,-10000]);
    expect(hire("0","0","0","0","0").floor).toBeNull();
  });
  it("berechnet Preis- und Absatzänderung einschließlich Schwelle", () => {
    const result = priceChange("100","60","100","20","-25");
    expect([result.revenueChange,result.resultChange].map(x=>x.toNumber())).toEqual([-1000,500]);
    expect(decimalText(result.tolerance,4)).toBe("0.3333");
    expect(() => priceChange("100","60","0","0","-101")).toThrow();
  });
  it("summiert zwölf Monate ohne doppelte Personalkosten", () => {
    const {annual,monthly} = business(fixture());
    expect([annual.revenue,annual.variable,annual.fixed,annual.payroll,annual.result].map(x=>x.toNumber())).toEqual([100000,20000,12000,45000,23000]);
    expect(monthly.reduce((total,row)=>total.plus(row.result),d(0)).eq(annual.result)).toBe(true);
    expect(monthly[1].result.toNumber()).toBe(-4750);
  });
  it("ersetzt Monatskosten, simuliert ohne Mutation und vergleicht", () => {
    const c = fixture();
    c.costPlan.push({id:crypto.randomUUID(),name:"Januar",costId:c.costs[0].id,month:1,value:"2000"});
    const baseline = business(c);
    const snapshot = JSON.stringify(c);
    const variant = business(c,{...newScenario(),price:"10",quantity:"-10",headcount:"20",payroll:"10",fixed:"-10",variable:"10",productive:"10",utilization:"20"});
    expect(baseline.annual.fixed.toNumber()).toBe(13000);
    expect([variant.annual.revenue,variant.annual.variable,variant.annual.fixed,variant.annual.payroll,variant.annual.headcount,variant.capacity.productive].map(x=>x.toNumber())).toEqual([99000,19800,11700,59400,1.2,1584]);
    expect(compare(baseline.annual.result,variant.annual.result).absolute?.toNumber()).toBe(-13900);
    expect(JSON.stringify(c)).toBe(snapshot);
  });
  it("trennt fehlende Ziele, Nullumsatz und Rundung", () => {
    const result = business(emptyCompany());
    expect(result.annual.revenue.toNumber()).toBe(0);
    expect(result.data.revenue).toBe(false);
    expect(result.annual.margin).toBeNull();
    expect(result.annual.profitTarget).toBeNull();
    expect(compare(d(0),d(1)).percent).toBeNull();
    expect(decimalText(d("-1.005"))).toBe("-1.01");
  });
});
