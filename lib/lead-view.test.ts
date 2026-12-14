import assert from "node:assert/strict";
import test from "node:test";

import { showsMetaDetails } from "@/lib/lead-view";
import type { Lead } from "@/lib/types";

function lead(partial: Partial<Lead>): Lead {
  return {
    id: "recDemoLead000001",
    createdTime: null,
    name: "Guest",
    source: "Website",
    phone: "(807) 555-0100",
    email: "guest@example.com",
    leadStatus: "Unread",
    statusLegacy: "",
    readAt: null,
    calledAt: null,
    messagedAt: null,
    emailedAt: null,
    estimateSentAt: null,
    followUpDate: null,
    plaudTranscript: [],
    notes: "",
    activityLog: "",
    leadCreatedTime: "",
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
    callLink: "tel:+18075550100",
    replyOnFacebook: "https://business.facebook.com/latest/inbox/all",
    emailLink: "mailto:guest@example.com",
    openMetaRecord: "",
    platformName: "",
    daysSinceLead: null,
    followUpDue: null,
    ...partial,
  };
}

test("Meta chrome stays off non-Meta leads, including the Facebook formula fallback", () => {
  assert.equal(showsMetaDetails(lead({ source: "Website" })), false);
  assert.equal(showsMetaDetails(lead({ source: "Email" })), false);
  assert.equal(showsMetaDetails(lead({ source: "Phone" })), false);
  assert.equal(showsMetaDetails(lead({ source: "Meta", replyOnFacebook: "" })), true);
  assert.equal(showsMetaDetails(lead({ source: "Email", campaignName: "Walleye weeks 2027" })), true);
  assert.equal(showsMetaDetails(lead({ source: "Website", metaLeadId: "1001" })), true);
});
