import Decimal from "decimal.js";
import { amount, companySchema, employee, scenario, signed, type Company, type Employee, type Scenario } from "./model";

export const MODEL_VERSION = "1.0.0";
export const D = Decimal.clone({ precision: 48, rounding: Decimal.ROUND_HALF_UP });
export const d = (value: Decimal.Value) => new D(value);
type Value = Decimal | null;
const zero = () => d(0);
const sum = (values: Decimal[]) => values.reduce((total, value) => total.plus(value), zero());
const div = (a: Decimal, b: Decimal): Value => b.gt(0) ? a.div(b) : null;
const multiply = (a: Value, b: Decimal): Value => a?.times(b) ?? null;
const delta = (a: Decimal, b: Value): Value => b === null ? null : a.minus(b);
const factor = (value: string) => d(1).plus(d(value).div(100));

export function personnel(input: Employee) {
  const e = employee.parse(input);
  const gross = d(e.salary).times(12);
  const bonus = d(e.bonus);
  const employer = gross.plus(bonus).times(e.rate);
  const other = d(e.other);
  const total = gross.plus(bonus).plus(employer).plus(other);
  const available = d(e.workdays).minus(e.vacation).minus(e.holidays).minus(e.sickness).times(e.dailyHours);
  const productive = available.times(d(1).minus(e.internal));
  const billable = productive.times(e.utilization);
  return { monthly:d(e.salary), gross, employer, bonus, other, total, available, productive, billable, utilization:d(e.utilization), hourly:div(total, available), productiveHourly:div(total, productive) };
}

function targetValues(fixed: Decimal, contributionRate: Value, profit: Value, margin: Value) {
  return {
    minimum: contributionRate === null ? null : div(fixed, contributionRate),
    profitTarget: contributionRate === null || profit === null ? null : div(fixed.plus(profit), contributionRate),
    marginTarget: contributionRate === null || margin === null ? null : div(fixed, contributionRate.minus(margin))
  };
}

function summarize(revenue: Decimal, variable: Decimal, fixed: Decimal, payroll: Decimal, headcount: Decimal, company: Company) {
  const costs = variable.plus(fixed).plus(payroll);
  const contribution = revenue.minus(variable);
  const result = revenue.minus(costs);
  const contributionRate = div(contribution,revenue);
  const targets = targetValues(fixed.plus(payroll), contributionRate, company.parameters.profit === null ? null : d(company.parameters.profit), company.parameters.margin === null ? null : d(company.parameters.margin));
  return { revenue, variable, fixed, payroll, costs, contribution, result, contributionRate, margin:div(result,revenue), payrollRatio:div(payroll,revenue), headcount, perEmployee:div(revenue,headcount), ...targets };
}

export function business(input: Company, changes?: Scenario) {
  const company = companySchema.parse(input);
  const s = changes ? scenario.parse(changes) : undefined;
  const f = (key: keyof Omit<Scenario,"id"|"name">) => s ? factor(s[key]) : d(1);
  const offers = new Map(company.offers.map(row => [row.id,row]));
  const plan = new Map(company.costPlan.map(row => [row.month + "/" + row.costId,row.value]));
  const staff = company.employees.map(personnel);
  const headcount = d(staff.length).times(f("headcount"));
  const staffing = f("headcount").times(f("productive"));
  const payroll = sum(staff.map(row => row.total)).times(f("headcount")).times(f("payroll"));
  const capacity = {
    available: sum(staff.map(row => row.available)).times(f("headcount")),
    productive: sum(staff.map(row => row.productive)).times(staffing),
    billable: sum(staff.map(row => row.productive.times(D.min(1,row.utilization.times(f("utilization")))))).times(staffing)
  };
  const costs = company.costs.map(row => ({...row, values:Array.from({length:12}, (_,index) => d(plan.get((index+1)+"/"+row.id) ?? row.monthly).times(f(row.type === "Fixkosten" ? "fixed" : "variable")))}));
  const lines = company.revenue.map(row => {
    const item = offers.get(row.offerId)!;
    const quantity = d(row.quantity).times(f("quantity"));
    const revenue = quantity.times(item.price).times(f("price"));
    const variable = quantity.times(item.unitCost).times(f("variable"));
    return { ...row, type:item.type, quantity, revenue, variable, contribution:revenue.minus(variable) };
  });
  const monthly = Array.from({length:12}, (_,index) => {
    const source = lines.filter(row => row.month === index+1);
    const fixed = sum(costs.filter(row => row.type === "Fixkosten").map(row => row.values[index]));
    const otherVariable = sum(costs.filter(row => row.type === "Variable Kosten").map(row => row.values[index]));
    const monthCompany = {...company, parameters:{...company.parameters,profit:null}};
    return summarize(sum(source.map(row=>row.revenue)),sum(source.map(row=>row.variable)).plus(otherVariable),fixed,payroll.div(12),headcount,monthCompany);
  });
  const annual = summarize(sum(monthly.map(row=>row.revenue)),sum(monthly.map(row=>row.variable)),sum(monthly.map(row=>row.fixed)),payroll,headcount,company);
  const hourlyCost = annual.fixed.plus(payroll);
  const hourly = { ...capacity, personnel:div(payroll,capacity.billable), overhead:div(annual.fixed,capacity.billable), floor:div(hourlyCost,capacity.billable), target:annual.profitTarget === null ? null : div(annual.profitTarget,capacity.billable), minimum:annual.minimum, targetRevenue:annual.profitTarget };
  return { annual, monthly, hourly, capacity, lines, costs, staff, data:{ revenue: company.revenue.length > 0, personnel:staff.length > 0, costs:costs.length > 0 } };
}

function read(value: string) { return d(amount.parse(value)); }
export function pricing(price: string, unitCost: string, overhead: string, margin: string, quantity: string) {
  const p = read(price), variable = read(unitCost), fixed = read(overhead), target = read(margin), q = read(quantity);
  if (target.gte(1)) throw new Error("Die Zielmarge muss unter 100 % liegen.");
  const own = variable.plus(fixed);
  const profit = p.minus(own);
  const contribution = p.minus(variable);
  return { own, variable, overhead:fixed, floor:own, target:own.div(d(1).minus(target)), markup:div(profit,own), margin:div(profit,p), contribution, contributionRate:div(contribution,p), total:contribution.times(q), result:profit.times(q) };
}
export function breakEven(price: string, unitCost: string, fixed: string, quantity: string) {
  const p = read(price), variable = read(unitCost), base = read(fixed), q = read(quantity);
  const units = div(base,p.minus(variable));
  const revenue = multiply(units,p);
  const distance = delta(q.times(p),revenue);
  return { units, revenue, distance, buffer:distance === null ? null : div(distance,q.times(p)) };
}
export function hire(personnelCost: string, overhead: string, hours: string, utilization: string, price: string) {
  const staff = read(personnelCost), fixed = read(overhead), capacity = read(hours), load = read(utilization), rate = read(price);
  if (load.gt(1)) throw new Error("Die Auslastung darf höchstens 100 % betragen.");
  const cost = staff.plus(fixed);
  const billable = capacity.times(load);
  const revenue = billable.times(rate);
  const required = div(cost,rate);
  return { staff, fixed, revenue, required, floor:div(cost,billable), breakEvenLoad:required === null ? null : div(required,capacity), result:revenue.minus(cost) };
}
export function priceChange(price: string, cost: string, quantity: string, pricePercent: string, quantityPercent: string) {
  const p = read(price), v = read(cost), q = read(quantity);
  const newPrice = p.times(factor(signed.parse(pricePercent)));
  const newQuantity = q.times(factor(signed.parse(quantityPercent)));
  if (newPrice.lt(0) || newQuantity.lt(0) || d(pricePercent).lt(-100) || d(quantityPercent).lt(-100)) throw new Error("Änderungen unter −100 % sind unzulässig.");
  const revenue = newPrice.times(newQuantity), contribution = newPrice.minus(v).times(newQuantity);
  const oldContribution = p.minus(v).times(q);
  const needed = div(oldContribution,newPrice.minus(v));
  const tolerance = needed === null || oldContribution.lt(0) ? null : div(q.minus(needed),q);
  return { newPrice,newQuantity,revenue,contribution,revenueChange:revenue.minus(p.times(q)),contributionChange:contribution.minus(oldContribution),resultChange:contribution.minus(oldContribution),tolerance };
}
export function compare(base: Value, variant: Value) {
  const absolute = base === null || variant === null ? null : variant.minus(base);
  return { absolute, percent:absolute === null || base === null ? null : div(absolute,base.abs()) };
}
export function decimalText(value: Value, places = 2) {
  return value === null ? null : value.toDecimalPlaces(places).toFixed(places);
}
