import { LeadError } from "@/lib/errors";

/** Old Post Lead Pipeline. Override with AIRTABLE_BASE_ID. */
export const DEFAULT_BASE_ID = "appdlgaEgNpL3D6Uf";

/** Leads table. Sales screens read and write this table only. */
export const DEFAULT_LEADS_TABLE_ID = "tbl9tHyT4yTfAZJ8G";

/** Marketing Relationships table. Marketing screens read and write this table only. */
export const DEFAULT_MARKETING_TABLE_ID = "tblXY1vIrYZbfDNcA";

const TABLE_ID = /^tbl[A-Za-z0-9]{14}$/;
const BASE_ID = /^app[A-Za-z0-9]{14}$/;

/**
 * Optional. The Old Post base has no META Leads table. When
 * AIRTABLE_META_LEADS_TABLE_ID is set, both clients refuse that id.
 */
export function metaLeadsTableId(configured?: string): string {
  const id = (configured ?? process.env.AIRTABLE_META_LEADS_TABLE_ID ?? "").trim();
  if (!id) return "";
  if (!TABLE_ID.test(id)) {
    throw new LeadError("AIRTABLE_META_LEADS_TABLE_ID is not a valid Airtable table id.", 500);
  }
  return id;
}

export function resolveBaseId(configured?: string): string {
  const id = (configured ?? process.env.AIRTABLE_BASE_ID ?? "").trim() || DEFAULT_BASE_ID;
  if (!BASE_ID.test(id)) throw new LeadError("AIRTABLE_BASE_ID is not a valid Airtable base id.", 500);
  return id;
}

export function resolveLeadsTableId(configured?: string, marketingTableId?: string): string {
  const id = (configured ?? process.env.LEADS_TABLE_ID ?? "").trim() || DEFAULT_LEADS_TABLE_ID;
  if (!TABLE_ID.test(id)) throw new LeadError("LEADS_TABLE_ID is not a valid Airtable table id.", 500);
  const meta = metaLeadsTableId();
  if (meta && id === meta) {
    throw new LeadError("Lead Centre never reads or writes the META Leads table.", 500);
  }
  const marketing = (marketingTableId ?? process.env.AIRTABLE_MARKETING_TABLE_ID ?? "").trim() || DEFAULT_MARKETING_TABLE_ID;
  if (id === marketing) {
    throw new LeadError("Lead Centre never reads or writes the Marketing Relationships table.", 500);
  }
  return id;
}

export function resolveMarketingTableId(configured?: string, leadsTableId?: string, metaTableId?: string): string {
  const id = (configured ?? "").trim() || DEFAULT_MARKETING_TABLE_ID;
  if (!TABLE_ID.test(id)) {
    throw new LeadError("AIRTABLE_MARKETING_TABLE_ID is not a valid Airtable table id.", 500);
  }
  const meta = metaLeadsTableId(metaTableId);
  if (meta && id === meta) {
    throw new LeadError("Marketing Relationships never reads or writes the META Leads table.", 500);
  }
  const leads = (leadsTableId ?? process.env.LEADS_TABLE_ID ?? "").trim() || DEFAULT_LEADS_TABLE_ID;
  if (id === leads) {
    throw new LeadError("Marketing Relationships never reads or writes the Leads table.", 500);
  }
  return id;
}
