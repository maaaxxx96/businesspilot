import { companySchema, type Company } from "../domain/model";
export type Workspace = "demo" | "own";
export interface CompanyRepository {
  load(workspace: Workspace): Promise<Company | null>;
  save(workspace: Workspace, data: Company): Promise<void>;
}
export function localRepository(storage: Storage): CompanyRepository {
  return {
    async load(workspace) {
      const raw = storage.getItem("businessmetrics:v1:"+workspace);
      return raw === null ? null : importCompany(raw);
    },
    async save(workspace,data) {
      storage.setItem("businessmetrics:v1:"+workspace,JSON.stringify(companySchema.parse(data)));
    }
  };
}
export function importCompany(text: string) {
  return companySchema.parse(JSON.parse(text));
}
