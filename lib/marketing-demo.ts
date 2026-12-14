import "server-only";

import { LeadError, assertMarketingRecordId } from "@/lib/errors";
import type { MarketingCreate, MarketingWrite } from "@/lib/marketing-input";
import { prependNote } from "@/lib/marketing-notes";
import type { MarketingRelationship } from "@/lib/marketing-types";
import { shiftTorontoDate, torontoWallTime } from "@/lib/format";

function at(daysAgo: number, hours: number, minutes: number): string {
  return torontoWallTime(shiftTorontoDate(-daysAgo), hours, minutes).toISOString();
}

function blank(
  partial: Partial<MarketingRelationship> & Pick<MarketingRelationship, "id" | "organization">,
): MarketingRelationship {
  const createdTime = partial.createdTime ?? new Date().toISOString();
  const updatedAt = partial.updatedAt ?? partial.lastContactedAt ?? createdTime;
  return {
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
    createdTime,
    updatedAt,
  };
}

function seed(): MarketingRelationship[] {
  return [
    blank({
      id: "recMktPartner0001",
      organization: "Destination Northern Ontario",
      contactName: "Dana Pell",
      roleTitle: "Travel trade",
      relationshipType: "Tourism Board / DMO",
      status: "Active Partner",
      phone: "(807) 555-0172",
      email: "dana.pell@example.com",
      website: "https://example.com/northern-ontario",
      location: "Sault Ste. Marie, ON",
      nextFollowUp: shiftTorontoDate(-3),
      lastContactedAt: at(21, 10, 15),
      updatedAt: at(4, 11, 30),
      summary: "Lists Old Post Lodge with fly-in and drive-in fishing packages on Lake St. Joseph.",
      notesLog: prependNote(
        prependNote("", "Agreed to feature the July walleye weeks in the travel-trade sheet.", new Date(at(40, 14, 0))),
        "Confirmed the lodge copy and the Sioux Lookout fly-in note.",
        new Date(at(21, 10, 15)),
      ),
      createdTime: at(40, 14, 0),
    }),
    blank({
      id: "recMktPartner0002",
      organization: "Sioux Lookout Air",
      contactName: "Chris Moreau",
      roleTitle: "Charter desk",
      relationshipType: "Airline / Air Service",
      status: "In Discussion",
      phone: "(807) 555-0194",
      email: "chris.moreau@example.com",
      website: "https://example.com/sioux-lookout-air",
      location: "Sioux Lookout, ON",
      nextFollowUp: shiftTorontoDate(0),
      lastContactedAt: at(6, 15, 40),
      updatedAt: at(0, 8, 15),
      summary: "Possible preferred timing on guest fly-ins from Sioux Lookout to the lodge dock.",
      notesLog: prependNote("", "Sent the 2027 arrival weeks and asked about Saturday turns.", new Date(at(6, 15, 40))),
      createdTime: at(12, 9, 0),
    }),
    blank({
      id: "recMktPartner0003",
      organization: "Ontario Out of Doors",
      contactName: "Priya Shah",
      roleTitle: "Advertising",
      relationshipType: "Media / Publication",
      status: "Outreach Sent",
      phone: "(416) 555-0133",
      email: "priya.shah@example.com",
      location: "Toronto, ON",
      nextFollowUp: shiftTorontoDate(4),
      lastContactedAt: at(2, 11, 5),
      updatedAt: at(2, 11, 5),
      summary: "Spring issue and a short feature on drive-in walleye weeks.",
      notesLog: prependNote("", "Emailed asking for the fishing-package rate card.", new Date(at(2, 11, 5))),
      createdTime: at(2, 11, 5),
    }),
    blank({
      id: "recMktPartner0004",
      organization: "Northwoods Angling",
      contactName: "Morgan Ellis",
      roleTitle: "Creator",
      relationshipType: "Influencer / Content Creator",
      status: "Prospect",
      phone: "(612) 555-0160",
      email: "morgan.ellis@example.com",
      location: "Minneapolis, MN",
      nextFollowUp: shiftTorontoDate(12),
      summary: "Films Midwest fishing trips. Has not been contacted yet.",
      createdTime: at(1, 8, 30),
      updatedAt: at(1, 8, 30),
    }),
    blank({
      id: "recMktPartner0005",
      organization: "Winnipeg Walleye Club",
      contactName: "Helen Cho",
      roleTitle: "Trip coordinator",
      relationshipType: "Fishing Club / Association",
      status: "On Hold",
      location: "Winnipeg, MB",
      summary: "Group week is paused until the club posts its summer draw.",
      notesLog: prependNote("", "They asked us to check back when the draw dates are up.", new Date(at(30, 9, 20))),
      lastContactedAt: at(30, 9, 20),
      updatedAt: at(14, 13, 45),
      createdTime: at(30, 9, 20),
    }),
    blank({
      id: "recMktPartner0006",
      organization: "Pickle Lake Outfitters",
      contactName: "Ruth Ibarra",
      roleTitle: "Owner",
      relationshipType: "Outfitter / Guide",
      status: "Active Partner",
      phone: "(807) 555-0108",
      email: "ruth.ibarra@example.com",
      location: "Pickle Lake, ON",
      summary: "Sends overflow guests when their own cabins are full.",
      createdTime: at(50, 9, 0),
      updatedAt: at(8, 15, 0),
      lastContactedAt: at(8, 15, 0),
    }),
    blank({
      id: "recMktPartner0007",
      organization: "Mid-Canada Sport Show",
      contactName: "Sam Berger",
      roleTitle: "Exhibitor desk",
      relationshipType: "Sport Show / Event",
      status: "Outreach Sent",
      location: "Winnipeg, MB",
      nextFollowUp: shiftTorontoDate(20),
      summary: "Booth enquiry for the spring show. Package one-pager not sent yet.",
      createdTime: at(3, 13, 10),
      updatedAt: at(3, 13, 10),
    }),
    blank({
      id: "recMktPartner0008",
      organization: "Superior Travel",
      contactName: "Nora Pelletier",
      roleTitle: "Agent",
      relationshipType: "Travel Agent / Booking Partner",
      status: "In Discussion",
      phone: "(218) 555-0144",
      email: "nora.pelletier@example.com",
      location: "Duluth, MN",
      summary: "Books fly-in weeks for Minnesota guests and wants a net rate.",
      createdTime: at(9, 11, 0),
      updatedAt: at(2, 16, 5),
    }),
    blank({
      id: "recMktPartner0009",
      organization: "Lake St. Joseph Provisions",
      contactName: "Avery Lang",
      roleTitle: "Buyer",
      relationshipType: "Supplier / Vendor",
      status: "Prospect",
      location: "Sioux Lookout, ON",
      summary: "Possible grocery and ice supplier for changeover day.",
      createdTime: at(5, 8, 45),
      updatedAt: at(5, 8, 45),
    }),
  ];
}

let state = seed();
let createdCount = 0;

function nextId(now: Date): string {
  createdCount += 1;
  const body = `${now.getTime().toString(36)}${createdCount.toString(36)}`.replace(/[^a-z0-9]/gi, "");
  return `rec${body.slice(-14).padStart(14, "0")}`;
}

function indexOf(id: string): number {
  assertMarketingRecordId(id);
  const index = state.findIndex((item) => item.id === id);
  if (index === -1) throw new LeadError("That relationship could not be found.", 404);
  return index;
}

function applyWrite(current: MarketingRelationship, input: MarketingWrite): MarketingRelationship {
  return {
    ...current,
    organization: input.organization,
    contactName: input.contactName,
    roleTitle: input.roleTitle,
    relationshipType: input.relationshipType,
    status: input.status,
    phone: input.phone,
    email: input.email,
    website: input.website,
    location: input.location,
    nextFollowUp: input.nextFollowUp,
    summary: input.summary,
  };
}

export function demoListMarketing(): MarketingRelationship[] {
  return state.map((item) => ({ ...item }));
}

export function demoGetMarketing(id: string): MarketingRelationship {
  return { ...state[indexOf(id)] };
}

export function demoCreateMarketing(input: MarketingCreate, now = new Date()): MarketingRelationship {
  const note = input.initialNote.trim();
  const created: MarketingRelationship = {
    ...applyWrite(
      {
        id: nextId(now),
        createdTime: now.toISOString(),
        updatedAt: now.toISOString(),
        organization: input.organization,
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
      },
      input,
    ),
    notesLog: note ? prependNote("", note, now) : "",
    lastContactedAt: note ? now.toISOString() : null,
    updatedAt: now.toISOString(),
  };
  state = [created, ...state];
  return { ...created };
}

export function demoUpdateMarketing(id: string, input: MarketingWrite): MarketingRelationship {
  const index = indexOf(id);
  state[index] = { ...applyWrite(state[index], input), updatedAt: new Date().toISOString() };
  return { ...state[index] };
}

export function demoAddMarketingNote(id: string, text: string, now = new Date()): MarketingRelationship {
  const index = indexOf(id);
  const current = state[index];
  state[index] = {
    ...current,
    notesLog: prependNote(current.notesLog, text, now),
    lastContactedAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  return { ...state[index] };
}

export function demoDeleteMarketing(id: string): void {
  const index = indexOf(id);
  state = state.filter((_, itemIndex) => itemIndex !== index);
}
