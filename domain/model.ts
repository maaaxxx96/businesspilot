import { z } from "zod";

export const amount = z.string().regex(/^(?:0|[1-9]\d{0,14})(?:\.\d{1,8})?$/);
export const signed = z.string().regex(/^-?(?:0|[1-9]\d{0,14})(?:\.\d{1,8})?$/);
const ratio = amount.refine(value => Number(value) <= 1, "Wert muss zwischen 0 und 1 liegen");
const entity = { id: z.uuid(), name: z.string().trim().min(1).max(120) };
const month = z.number().int().min(1).max(12);
export const offer = z.object({ ...entity, type: z.enum(["Produkt", "Dienstleistung"]), price: amount, unitCost: amount });
export const employee = z.object({ ...entity, salary: amount, rate: ratio, bonus: amount, other: amount, workdays: amount, dailyHours: amount, vacation: amount, holidays: amount, sickness: amount, internal: ratio, utilization: ratio }).refine(e => Number(e.vacation) + Number(e.holidays) + Number(e.sickness) <= Number(e.workdays) + 1e-9, "Abwesenheit übersteigt Arbeitstage");
export const cost = z.object({ ...entity, type: z.enum(["Fixkosten", "Variable Kosten"]), category: z.string().min(1), monthly: amount });
export const revenue = z.object({ ...entity, month, offerId: z.uuid(), quantity: amount });
export const costPlan = z.object({ ...entity, month, costId: z.uuid(), value: amount });
const change = signed.refine(value => Number(value) >= -100);
export const scenario = z.object({ ...entity, price: change, quantity: change, headcount: change, payroll: change, productive: change, utilization: change, fixed: change, variable: change });
export const adjustments = ["price","quantity","headcount","payroll","productive","utilization","fixed","variable"] as const;
export const companySchema = z.object({
  version: z.literal(1), id: z.uuid(), name: z.string().trim().min(1), location: z.string(), year: z.number().int().min(1900).max(2200), fictional: z.boolean(),
  offers: z.array(offer), employees: z.array(employee), costs: z.array(cost), revenue: z.array(revenue), costPlan: z.array(costPlan), scenarios: z.array(scenario),
  parameters: z.object({ id: z.uuid(), profit: amount.nullable(), margin: ratio.nullable() }),
  results: z.array(z.object({ id: z.uuid(), module: z.string(), modelVersion: z.string(), inputs: z.record(z.string(), z.string()), values: z.record(z.string(), z.string().nullable()) }))
}).superRefine((company, ctx) => {
  const rows = [...company.offers, ...company.employees, ...company.costs, ...company.revenue, ...company.costPlan, ...company.scenarios, ...company.results, company.parameters, company];
  if (new Set(rows.map(row => row.id)).size !== rows.length) ctx.addIssue({code:"custom",message:"Doppelte Datensatz-ID"});
  const offerIds = new Set(company.offers.map(row => row.id));
  const costIds = new Set(company.costs.map(row => row.id));
  if (company.revenue.some(row => !offerIds.has(row.offerId)) || company.costPlan.some(row => !costIds.has(row.costId))) ctx.addIssue({code:"custom",message:"Ungültige Referenz im Monatsplan"});
  if (new Set(company.costPlan.map(row => row.month + "/" + row.costId)).size !== company.costPlan.length) ctx.addIssue({code:"custom",message:"Je Kostenposition und Monat ist ein Planwert zulässig"});
});
export type Company = z.infer<typeof companySchema>;
export type Employee = z.infer<typeof employee>;
export type Scenario = z.infer<typeof scenario>;
export function newScenario(name = "Neues Szenario", id = crypto.randomUUID() as string): Scenario {
  return { id, name, price:"0",quantity:"0",headcount:"0",payroll:"0",productive:"0",utilization:"0",fixed:"0",variable:"0" };
}
export function emptyCompany() : Company {
  return {version:1,id:crypto.randomUUID(),name:"Mein Unternehmen",location:"",year:new Date().getFullYear(),fictional:false,offers:[],employees:[],costs:[],revenue:[],costPlan:[],scenarios:["Ausgangssituation","Base Case","Best Case","Worst Case"].map(name => newScenario(name)),parameters:{id:crypto.randomUUID(),profit:null,margin:null},results:[]};
}
