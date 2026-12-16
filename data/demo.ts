import { emptyCompany, newScenario } from "../domain/model";

export function createDemo() {
  const c = {...emptyCompany(), name:"Nordwerk Consulting", location:"Hamburg", year:2026, fictional:true};
  c.offers = [["Strategieberatung","155","12"],["Prozessoptimierung","125","10"],["Team-Workshops","185","25"]].map(([name,price,unitCost])=>({id:crypto.randomUUID(),type:"Dienstleistung",name,price,unitCost}));
  c.employees = ["Geschäftsführung","Projektleitung","Senior Consulting","Consulting A","Consulting B","Consulting C","Consulting D","Workshop-Leitung","Office Management","Vertrieb"].map((name,index)=>({
    id:crypto.randomUUID(),name,salary:String([6500,5300,5000,4500,4400,4300,4200,4700,3600,4100][index]),rate:"0.22",bonus:"1800",other:"1200",workdays:"261",dailyHours:"8",
    vacation:"30",holidays:"10",sickness:"8",internal:index >= 8 ? "0.75" : "0.20",utilization:"0.82"
  }));
  c.costs = [
    {id:crypto.randomUUID(),name:"Büro und Infrastruktur",type:"Fixkosten",category:"Raumkosten",monthly:"5600"},
    {id:crypto.randomUUID(),name:"Software und Lizenzen",type:"Fixkosten",category:"IT",monthly:"2300"},
    {id:crypto.randomUUID(),name:"Versicherungen und Verwaltung",type:"Fixkosten",category:"Verwaltung",monthly:"2100"},
    {id:crypto.randomUUID(),name:"Reise- und Projektkosten",type:"Variable Kosten",category:"Reisen",monthly:"3200"}
  ];
  const volume = [0.83,0.9,0.94,1.02,0.98,1.07,0.96,0.89,1.09,1.12,1.13,1.01];
  c.revenue = volume.flatMap((multiplier,index)=>c.offers.map((item,itemIndex)=>({id:crypto.randomUUID(),name:item.name,offerId:item.id,month:index+1,quantity:String(Math.round([340,250,95][itemIndex]*multiplier))})));
  c.costPlan = [{id:crypto.randomUUID(),name:"Reisekosten Dezember",costId:c.costs[3].id,month:12,value:"4100"}];
  c.parameters.profit = "120000";
  c.parameters.margin = "0.15";
  c.scenarios = [
    newScenario("Ausgangssituation"), {...newScenario("Base Case"),price:"3",quantity:"2"},
    {...newScenario("Best Case"),price:"7",quantity:"10",fixed:"-5"},
    {...newScenario("Worst Case"),quantity:"-14",variable:"10",payroll:"3"}
  ];
  return c;
}
