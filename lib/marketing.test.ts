import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_BASE_ID,
  DEFAULT_LEADS_TABLE_ID,
  DEFAULT_MARKETING_TABLE_ID,
  resolveBaseId,
  resolveLeadsTableId,
  resolveMarketingTableId,
} from "@/lib/marketing-guard";
import { parseMarketingCreate, parseMarketingNote, parseMarketingUpdate } from "@/lib/marketing-input";
import { parseNotesLog, prependNote } from "@/lib/marketing-notes";
import { mapMarketingRecord, toAirtableFields } from "@/lib/marketing-record";
import { compareRelationships, followUpState, matchesMarketingQuery, mediaOptionsReport, recordTiming, reportHref } from "@/lib/marketing-view";
import type { MarketingRelationship } from "@/lib/marketing-types";

const when = new Date("2026-11-20T01:55:00.000Z");

function relationship(partial: Partial<MarketingRelationship> & Pick<MarketingRelationship, "id" | "organization">): MarketingRelationship {
  return {
    createdTime: null,
    updatedAt: null,
    contactName: "",
    roleTitle: "",
    relationshipType: "",
    status: "Prospect",
    phone: "",
    email: "",
    website: "",
    location: "",
    nextFollowUp: null,
    lastContactedAt: null,
    summary: "",
    notesLog: "",
    mediaOptionsReport: "",
    ...partial,
  };
}

test("table ids default to Old Post Lead Pipeline and stay on their own tables", () => {
  assert.equal(resolveBaseId(""), DEFAULT_BASE_ID);
  assert.equal(resolveBaseId("appdlgaEgNpL3D6Uf"), "appdlgaEgNpL3D6Uf");
  assert.equal(resolveLeadsTableId("", DEFAULT_MARKETING_TABLE_ID), DEFAULT_LEADS_TABLE_ID);
  assert.throws(() => resolveLeadsTableId(DEFAULT_MARKETING_TABLE_ID, DEFAULT_MARKETING_TABLE_ID), /Marketing Relationships/);
  assert.equal(resolveMarketingTableId(undefined), "tblXY1vIrYZbfDNcA");
  assert.equal(resolveMarketingTableId("  "), "tblXY1vIrYZbfDNcA");
  assert.equal(resolveMarketingTableId("tblXY1vIrYZbfDNcA"), "tblXY1vIrYZbfDNcA");
  assert.throws(() => resolveMarketingTableId(DEFAULT_LEADS_TABLE_ID), /Leads table/);
  assert.throws(() => resolveMarketingTableId("tblCustomTable001", "tblCustomTable001"), /Leads table/);
  assert.throws(() => resolveMarketingTableId("tblMetaGuard00001", undefined, "tblMetaGuard00001"), /META Leads/);
  assert.throws(() => resolveMarketingTableId("not-a-table"), /not a valid/);
});

test("notes prepend a Toronto stamp, newest first", () => {
  const first = prependNote("", "Left a voicemail", when);
  assert.equal(first, "2026-11-19 8:55 PM ET · Left a voicemail");
  const second = prependNote(first, "They called back\nand asked for a deck", when);
  assert.equal(second, "2026-11-19 8:55 PM ET · They called back and asked for a deck\n2026-11-19 8:55 PM ET · Left a voicemail");
  const entries = parseNotesLog(second);
  assert.equal(entries.length, 2);
  assert.equal(entries[0]?.text, "They called back and asked for a deck");
  assert.equal(entries[1]?.stamp, "2026-11-19 8:55 PM ET");
  assert.throws(() => prependNote("", "   "), /Write a note/);
});

test("create defaults status, normalizes the website, and keeps notes off the field write", () => {
  const created = parseMarketingCreate({
    organization: "  Bath Hardware  ",
    website: "example.com/bath",
    email: "ada@example.com",
    initialNote: " Intro email ",
  });
  assert.equal(created.organization, "Bath Hardware");
  assert.equal(created.status, "Prospect");
  assert.equal(created.website, "https://example.com/bath");
  assert.equal(created.initialNote, "Intro email");
  const fields = toAirtableFields(created, "create", null);
  assert.equal(fields.Organization, "Bath Hardware");
  assert.equal(fields.Status, "Prospect");
  assert.equal(fields["Website / Social"], "https://example.com/bath");
  assert.equal("Notes Log" in fields, false);
  assert.equal("Last Contacted At" in fields, false);
  assert.throws(() => parseMarketingCreate({ organization: "Ok", status: "Customer" }), /status/);
  assert.throws(() => parseMarketingCreate({ organization: "Ok", email: "not-an-email" }), /email/);
  assert.throws(() => parseMarketingCreate({ organization: "Ok", nextFollowUp: "2026-02-31" }), /date/);
  assert.throws(() => parseMarketingCreate({}), /Organization is required/);
});

test("updates can clear optional fields and notes are a separate payload", () => {
  const updated = parseMarketingUpdate({
    organization: "County Weekly",
    relationshipType: "Media / Publication",
    status: "On Hold",
    nextFollowUp: "",
    website: "",
  });
  const fields = toAirtableFields(updated, "update", null);
  assert.equal(fields["Relationship Type"], "Media / Publication");
  assert.equal(fields["Next Follow-up"], null);
  assert.equal(fields["Website / Social"], null);
  assert.equal(fields.Status, "On Hold");
  assert.equal("Last Updated At" in fields, false);
  assert.equal(parseMarketingNote({ text: "  Sent the kit  " }), "Sent the kit");
});

test("created time comes from the Airtable record and last updated falls back in order", () => {
  const withFormula = mapMarketingRecord({
    id: "recMktPartner0001",
    createdTime: "2026-11-01T18:00:00.000Z",
    fields: {
      Organization: "Kingston Home Builders Association",
      "Last Updated At": "2026-12-02T08:15:00.000Z",
      "Last Contacted At": "2026-11-20T15:00:00.000Z",
    },
  });
  assert.equal(withFormula.createdTime, "2026-11-01T18:00:00.000Z");
  assert.equal(withFormula.updatedAt, "2026-12-02T08:15:00.000Z");
  assert.equal(
    recordTiming(withFormula).summary,
    "Created Nov 1, 2026 · Updated Dec 2, 2026, 3:15 AM",
  );
  assert.equal(
    recordTiming(withFormula).exact,
    "Created Nov 1, 2026, 1:00 PM ET · Updated Dec 2, 2026, 3:15 AM ET",
  );

  const fromContact = mapMarketingRecord({
    id: "recMktPartner0002",
    createdTime: "2026-11-01T18:00:00.000Z",
    fields: { "Last Contacted At": "2026-11-20T15:00:00.000Z" },
  });
  assert.equal(fromContact.updatedAt, "2026-11-20T15:00:00.000Z");

  const fromCreated = mapMarketingRecord({
    id: "recMktPartner0003",
    createdTime: "2026-11-01T18:00:00.000Z",
    fields: {},
  });
  assert.equal(fromCreated.updatedAt, "2026-11-01T18:00:00.000Z");
  assert.equal(recordTiming({ createdTime: null, updatedAt: null }).summary, "Created Unknown · Updated Unknown");
});

test("follow-ups due today sort ahead of later names", () => {
  const today = "2026-12-02";
  const overdue = relationship({ id: "recMktPartner0002", organization: "Zulu Supply", nextFollowUp: "2026-11-01" });
  const due = relationship({ id: "recMktPartner0003", organization: "Alpha Market", nextFollowUp: today });
  const later = relationship({ id: "recMktPartner0001", organization: "Alpha Market", nextFollowUp: "2026-12-20" });
  assert.equal(followUpState(overdue.nextFollowUp, today), "overdue");
  assert.equal(followUpState(due.nextFollowUp, today), "due");
  assert.equal(followUpState(null, today), "none");
  const ordered = [later, overdue, due].sort((a, b) => compareRelationships(a, b, today));
  assert.deepEqual(
    ordered.map((item) => item.id),
    ["recMktPartner0002", "recMktPartner0003", "recMktPartner0001"],
  );
  assert.equal(matchesMarketingQuery(overdue, "zulu"), true);
  assert.equal(matchesMarketingQuery(overdue, "alpha"), false);
});

test("media options report maps from Airtable, is never written back, and only renders http(s) links", () => {
  const withReport = mapMarketingRecord({
    id: "recMktPartner0004",
    fields: { Organization: "Better Farming", "Media Options Report": "  https://example.com/report  " },
  });
  assert.equal(withReport.mediaOptionsReport, "https://example.com/report");
  assert.equal(mapMarketingRecord({ id: "recMktPartner0005", fields: {} }).mediaOptionsReport, "");
  const fields = toAirtableFields(parseMarketingUpdate({ organization: "Better Farming" }), "update", null);
  assert.equal("Media Options Report" in fields, false);
  assert.equal(reportHref("https://example.com/report"), "https://example.com/report");
  assert.equal(reportHref("example.com/report"), "https://example.com/report");
  assert.equal(reportHref("javascript:alert(1)"), "");
  assert.equal(reportHref(""), "");
});

test("the marketing banner stays off unless MEDIA_OPTIONS_REPORT_URL is an http link", () => {
  const previousUrl = process.env.MEDIA_OPTIONS_REPORT_URL;
  const previousTitle = process.env.MEDIA_OPTIONS_REPORT_TITLE;
  delete process.env.MEDIA_OPTIONS_REPORT_URL;
  delete process.env.MEDIA_OPTIONS_REPORT_TITLE;
  assert.equal(mediaOptionsReport(), null);
  process.env.MEDIA_OPTIONS_REPORT_URL = "javascript:alert(1)";
  assert.equal(mediaOptionsReport(), null);
  process.env.MEDIA_OPTIONS_REPORT_URL = "https://example.com/media";
  process.env.MEDIA_OPTIONS_REPORT_TITLE = "  2027 schedule  ";
  assert.deepEqual(mediaOptionsReport(), { title: "2027 schedule", href: "https://example.com/media" });
  if (previousUrl == null) delete process.env.MEDIA_OPTIONS_REPORT_URL;
  else process.env.MEDIA_OPTIONS_REPORT_URL = previousUrl;
  if (previousTitle == null) delete process.env.MEDIA_OPTIONS_REPORT_TITLE;
  else process.env.MEDIA_OPTIONS_REPORT_TITLE = previousTitle;
});
