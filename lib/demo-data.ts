import "server-only";

import { applyContactLog, type ContactAction } from "@/lib/contact-log";
import { formatDateTime, shiftTorontoDate, torontoWallTime } from "@/lib/format";
import { presentLead } from "@/lib/lead-view";
import { buildPatch, isEmptyPatch } from "@/lib/patch";
import type { Assignee, FieldMeta, Lead, LeadAction, LeadListResponse, LeadResponse, LeadSchema } from "@/lib/types";
import { LeadError, assertRecordId } from "@/lib/errors";

const AVERY: Assignee = {
  id: "usrDemoAvery00001",
  name: "Avery Lang",
  email: "avery.lang@oldpost.example",
};

const MORGAN: Assignee = {
  id: "usrDemoMorgan0001",
  name: "Morgan Ellis",
  email: "morgan.ellis@oldpost.example",
};

const META_INBOX = "https://business.facebook.com/latest/inbox/all";

const ASSIGNEES = [AVERY, MORGAN];

function at(daysAgo: number, hours: number, minutes: number): string {
  return torontoWallTime(shiftTorontoDate(-daysAgo), hours, minutes).toISOString();
}

function blankLead(partial: Partial<Lead> & Pick<Lead, "id" | "name">): Lead {
  const created = partial.createdTime ?? partial.metaCreatedAt ?? new Date().toISOString();
  return {
    createdTime: created,
    source: "Website",
    phone: "",
    email: "",
    leadStatus: "Unread",
    statusLegacy: "NEW",
    readAt: null,
    calledAt: null,
    messagedAt: null,
    emailedAt: null,
    estimateSentAt: null,
    followUpDate: null,
    plaudTranscript: [],
    notes: "",
    activityLog: "",
    leadCreatedTime: formatDateTime(created),
    metaRecordId: "",
    metaLeadId: "",
    postalCode: "",
    clientComments: "",
    adName: "",
    campaignName: "",
    adSetName: "",
    formName: "",
    platform: "",
    metaInboxUrl: "",
    metaCreatedAt: null,
    assignedTo: null,
    lastAction: "",
    lastActionAt: null,
    callOutcome: "",
    nonQualifiedReason: "",
    closeOutcome: "",
    estimateAmount: null,
    callLink: "",
    replyOnFacebook: "",
    emailLink: "",
    openMetaRecord: "",
    platformName: "",
    daysSinceLead: null,
    followUpDue: null,
    ...partial,
  };
}

function seed(): Lead[] {
  const priya = at(0, 8, 40);
  const sam = at(1, 19, 5);
  const nora = at(2, 11, 20);
  const chris = at(3, 15, 45);
  const dana = at(4, 9, 10);
  const helen = at(6, 13, 5);
  const marc = at(12, 16, 30);
  const ruth = at(18, 10, 0);

  return [
    blankLead({
      id: "recDemoLead000001",
      name: "Priya Nandakumar",
      source: "Meta",
      phone: "(807) 555-0148",
      email: "priya.nandakumar@example.com",
      postalCode: "P8T 1B2",
      leadStatus: "Unread",
      statusLegacy: "NEW",
      clientComments: "Looking at a July walleye week for four. Drive-in from Sioux Lookout if the road is open.",
      adName: "July walleye week",
      campaignName: "Walleye weeks 2027",
      adSetName: "Drive-in and fly-in",
      formName: "Trip enquiry",
      platform: "fb",
      metaInboxUrl: META_INBOX,
      metaCreatedAt: priya,
      createdTime: priya,
      leadCreatedTime: formatDateTime(priya),
      metaLeadId: "10018422001",
    }),
    blankLead({
      id: "recDemoLead000002",
      name: "Sam Berger",
      source: "Meta",
      phone: "(204) 555-0172",
      email: "sam.berger@example.com",
      postalCode: "R3C 1A1",
      leadStatus: "Messaged",
      statusLegacy: "New",
      messagedAt: at(1, 19, 40),
      lastAction: "Messaged on Facebook",
      lastActionAt: at(1, 19, 40),
      activityLog: "2026-12-13 7:40 PM ET · Status changed: Unread -> Messaged\n2026-12-13 7:40 PM ET · Messaged on Facebook",
      clientComments: "Party of two from Winnipeg. Asked about fly-in and whether boats are included.",
      adName: "Fly-in fishing week",
      campaignName: "Walleye weeks 2027",
      adSetName: "Manitoba and Minnesota",
      formName: "Trip enquiry",
      platform: "ig",
      metaInboxUrl: META_INBOX,
      metaCreatedAt: sam,
      createdTime: sam,
      leadCreatedTime: formatDateTime(sam),
      metaLeadId: "10018422018",
    }),
    blankLead({
      id: "recDemoLead000003",
      name: "Nora Pelletier",
      source: "Website",
      phone: "(807) 555-0194",
      email: "nora.pelletier@example.com",
      postalCode: "P7B 2C4",
      leadStatus: "Called",
      statusLegacy: "Called",
      readAt: at(2, 11, 35),
      calledAt: at(2, 11, 42),
      callOutcome: "No Answer",
      lastAction: "Called - No Answer",
      lastActionAt: at(2, 11, 42),
      activityLog: "2026-12-12 11:42 AM ET · Call",
      assignedTo: AVERY,
      clientComments: "Website form. Family of five, second week of July. Asked about the drive-in cabins.",
      createdTime: nora,
      leadCreatedTime: formatDateTime(nora),
      followUpDate: shiftTorontoDate(1),
    }),
    blankLead({
      id: "recDemoLead000004",
      name: "Chris Belanger",
      source: "Email",
      phone: "(204) 555-0115",
      email: "chris.belanger@example.com",
      postalCode: "R2C 0A4",
      leadStatus: "Emailed",
      statusLegacy: "Read",
      readAt: at(3, 16, 0),
      emailedAt: at(3, 16, 20),
      lastAction: "Emailed",
      lastActionAt: at(3, 16, 20),
      activityLog: "2026-12-11 4:20 PM ET · Email",
      assignedTo: MORGAN,
      clientComments: "Emailed about a fly-in from Winnipeg for the first open August week.",
      createdTime: chris,
      leadCreatedTime: formatDateTime(chris),
      notes: "Read the email. They asked us not to call after 7.",
    }),
    blankLead({
      id: "recDemoLead000005",
      name: "Dana Cho",
      source: "Phone",
      phone: "(807) 555-0160",
      email: "dana.cho@example.com",
      postalCode: "P7A 1A1",
      leadStatus: "Read",
      statusLegacy: "Follow-up Queued",
      readAt: at(4, 9, 30),
      calledAt: at(4, 10, 5),
      callOutcome: "Answered",
      lastAction: "Follow-up Scheduled",
      lastActionAt: at(4, 10, 20),
      assignedTo: AVERY,
      followUpDate: shiftTorontoDate(-1),
      clientComments: "Called the lodge. Party of four, drive-in week, two boats. Wants shore lunch confirmed.",
      createdTime: dana,
      leadCreatedTime: formatDateTime(dana),
      notes: "Answered. Send the July drive-in rate, then book a call Thursday.",
      plaudTranscript: [
        {
          id: "attDemoTranscript1",
          url: "/sample-transcript.txt",
          filename: "dana-cho-call.txt",
          type: "text/plain",
          size: 420,
        },
      ],
    }),
    blankLead({
      id: "recDemoLead000006",
      name: "Helen Ward",
      source: "Website",
      phone: "(612) 555-0133",
      email: "helen.ward@example.com",
      postalCode: "55401",
      leadStatus: "Qualified",
      statusLegacy: "Estimate Sent",
      readAt: at(6, 13, 20),
      calledAt: at(6, 14, 0),
      emailedAt: at(5, 16, 40),
      estimateSentAt: at(5, 16, 40),
      estimateAmount: 8400,
      callOutcome: "Answered",
      lastAction: "Estimate Sent",
      lastActionAt: at(5, 16, 40),
      assignedTo: MORGAN,
      followUpDate: shiftTorontoDate(3),
      clientComments: "Website form from Minneapolis. American plan week for four, fly-in from Sioux Lookout.",
      createdTime: helen,
      leadCreatedTime: formatDateTime(helen),
      notes: "Good conversation. They want the cabin nearest the main dock.\nPackage quote emailed. Waiting on their travel dates.",
    }),
    blankLead({
      id: "recDemoLead000007",
      name: "Marc Adelman",
      source: "Referral",
      phone: "(416) 555-0188",
      email: "marc.adelman@example.com",
      postalCode: "M5V 2T6",
      leadStatus: "Non-Qualified",
      statusLegacy: "Closed",
      readAt: at(12, 16, 45),
      calledAt: at(12, 17, 10),
      callOutcome: "Answered",
      nonQualifiedReason: "Project Not a Fit",
      lastAction: "Called - Answered",
      lastActionAt: at(12, 17, 10),
      assignedTo: AVERY,
      clientComments: "Referred by a past guest. Asked about a hunt-only week with no fishing.",
      createdTime: marc,
      leadCreatedTime: formatDateTime(marc),
      notes: "Hunt-only request. Old Post books fishing packages on Lake St. Joseph, so this one is not a fit.",
    }),
    blankLead({
      id: "recDemoLead000008",
      name: "Ruth Ibarra",
      source: "Meta",
      phone: "(807) 555-0104",
      email: "ruth.ibarra@example.com",
      postalCode: "P8T 1C8",
      leadStatus: "Closed",
      statusLegacy: "Closed",
      readAt: at(18, 10, 20),
      calledAt: at(18, 11, 0),
      estimateSentAt: at(16, 15, 0),
      estimateAmount: 12600,
      callOutcome: "Answered",
      closeOutcome: "Won",
      lastAction: "Estimate Sent",
      lastActionAt: at(14, 9, 30),
      assignedTo: MORGAN,
      followUpDate: shiftTorontoDate(-10),
      clientComments: "Ready to book the outpost cabin for a full week in August.",
      adName: "Outpost cabin week",
      campaignName: "Walleye weeks 2027",
      adSetName: "Drive-in and fly-in",
      formName: "Trip enquiry",
      platform: "ig",
      metaInboxUrl: META_INBOX,
      metaCreatedAt: ruth,
      createdTime: ruth,
      leadCreatedTime: formatDateTime(ruth),
      metaLeadId: "10018417044",
      notes: "Deposit received. Week is on the board.",
    }),
  ];
}

const demoGlobal = globalThis as typeof globalThis & { __oplDemoLeads?: Lead[] };
if (!demoGlobal.__oplDemoLeads) demoGlobal.__oplDemoLeads = seed();
const state = demoGlobal.__oplDemoLeads;

function field(name: string, type: string, choices: string[] = []): [string, FieldMeta] {
  return [name, { name, type, choices }];
}

function demoSchema(): LeadSchema {
  return {
    loaded: true,
    fields: new Map([
      field("Name", "singleLineText"),
      field("Source", "singleSelect", ["Meta", "Website", "Email", "Referral", "Phone", "Other"]),
      field("Phone", "phoneNumber"),
      field("Email", "email"),
      field("Status (Legacy)", "singleSelect", [
        "New",
        "Read",
        "Called",
        "Estimate Sent",
        "Follow-up Queued",
        "Closed",
        "NEW",
      ]),
      field("Read At", "dateTime"),
      field("Called At", "dateTime"),
      field("Estimate Sent At", "dateTime"),
      field("Follow-up Date", "date"),
      field("Plaud Transcript", "multipleAttachments"),
      field("Notes", "multilineText"),
      field("Lead Created Time", "singleLineText"),
      field("Lead Status", "singleSelect", ["Unread", "Read", "Called", "Messaged", "Emailed", "Qualified", "Non-Qualified", "Closed"]),
      field("META Record ID", "singleLineText"),
      field("Meta Lead ID", "singleLineText"),
      field("Postal Code", "singleLineText"),
      field("Client Comments", "multilineText"),
      field("Ad Name", "singleLineText"),
      field("Campaign Name", "singleLineText"),
      field("Ad Set Name", "singleLineText"),
      field("Form Name", "singleLineText"),
      field("Platform", "singleLineText"),
      field("Meta Inbox URL", "url"),
      field("Assigned To", "singleCollaborator"),
      field("Meta Created At", "dateTime"),
      field("Messaged At", "dateTime"),
      field("Emailed At", "dateTime"),
      field("Activity Log", "multilineText"),
      field("Last Action At", "dateTime"),
      field("Last Action", "singleSelect", [
        "Marked Read",
        "Called",
        "Called - Answered",
        "Called - No Answer",
        "Left Voicemail",
        "Messaged on Facebook",
        "Emailed",
        "Estimate Sent",
        "Site Visit Booked",
        "Follow-up Scheduled",
        "Other",
      ]),
      field("Call Outcome", "singleSelect", [
        "Answered",
        "No Answer",
        "Left Voicemail",
        "Call Back Later",
        "Wrong Number",
      ]),
      field("Non-Qualified Reason", "singleSelect", [
        "Outside Service Area",
        "Budget",
        "Project Not a Fit",
        "Not Interested",
        "Unreachable",
        "Duplicate",
        "Spam / Test Lead",
        "Other",
      ]),
      field("Close Outcome", "singleSelect", ["Won", "Lost"]),
      field("Estimate Amount", "currency"),
      field("Call", "formula"),
      field("Reply on Facebook", "formula"),
      field("Email Link", "formula"),
      field("Open META Record", "formula"),
      field("Platform Name", "formula"),
      field("Days Since Lead", "formula"),
      field("Follow-up Due", "formula"),
    ]),
  };
}

export function demoOptions() {
  const schema = demoSchema();
  const choices = (name: string) => schema.fields.get(name)?.choices ?? [];
  return {
    leadStatus: choices("Lead Status"),
    callOutcome: choices("Call Outcome"),
    nonQualifiedReason: choices("Non-Qualified Reason"),
    closeOutcome: choices("Close Outcome"),
    lastAction: choices("Last Action"),
    source: choices("Source"),
    assignees: ASSIGNEES,
    fields: [...schema.fields.keys()],
  };
}

function sortedPresented(): Lead[] {
  return state
    .map((lead) => presentLead({ ...lead, daysSinceLead: null, followUpDue: null, platformName: "", callLink: "", emailLink: "", replyOnFacebook: "" }))
    .sort((a, b) => {
      const left = Date.parse(b.metaCreatedAt || b.createdTime || "") || 0;
      const right = Date.parse(a.metaCreatedAt || a.createdTime || "") || 0;
      return left - right;
    });
}

function findAssignee(id: string | null): Assignee | null {
  if (!id) return null;
  return ASSIGNEES.find((person) => person.id === id) ?? null;
}

function apply(id: string, action: LeadAction | { type: "markRead" }): { lead: Lead; notices: string[] } {
  const index = state.findIndex((lead) => lead.id === id);
  if (index === -1) throw new LeadError("That lead could not be found.", 404);
  const current = state[index];
  const assignee = action.type === "assign" ? findAssignee(action.assigneeId) : null;
  if (action.type === "assign" && action.assigneeId && !assignee) {
    throw new LeadError("That teammate is not available to assign.");
  }
  const { patch, notices } = buildPatch(current, action, demoSchema(), { now: new Date(), assignee });
  if (!isEmptyPatch(patch)) {
    state[index] = { ...current, ...patch };
  }
  const next = state[index];
  return {
    lead: presentLead({
      ...next,
      daysSinceLead: null,
      followUpDue: null,
      platformName: "",
      callLink: "",
      emailLink: "",
      replyOnFacebook: "",
    }),
    notices,
  };
}

export function demoList(): LeadListResponse {
  return {
    demo: true,
    generatedAt: new Date().toISOString(),
    leads: sortedPresented(),
    options: demoOptions(),
  };
}

export function demoOpen(id: string): LeadResponse {
  assertRecordId(id);
  const { lead, notices } = apply(id, { type: "markRead" });
  return {
    demo: true,
    generatedAt: new Date().toISOString(),
    lead,
    options: demoOptions(),
    notices,
  };
}

export function demoLogContact(id: string, action: ContactAction, actor: string | null): LeadResponse {
  assertRecordId(id);
  const index = state.findIndex((lead) => lead.id === id);
  if (index === -1) throw new LeadError("That lead could not be found.", 404);
  const current = state[index];
  state[index] = { ...current, ...applyContactLog(current, action, new Date(), actor) };
  return {
    demo: true,
    generatedAt: new Date().toISOString(),
    lead: presentLead({
      ...state[index],
      daysSinceLead: null,
      followUpDue: null,
      platformName: "",
      callLink: "",
      emailLink: "",
      replyOnFacebook: "",
    }),
    options: demoOptions(),
    notices: [],
  };
}

export function demoUpdate(id: string, action: LeadAction): LeadResponse {
  assertRecordId(id);
  const { lead, notices } = apply(id, action);
  return {
    demo: true,
    generatedAt: new Date().toISOString(),
    lead,
    options: demoOptions(),
    notices,
  };
}
