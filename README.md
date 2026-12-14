# Old Post Lodge Lead Centre

Desk for trip enquiries at [Old Post Lodge](https://www.oldpost.com), a fly-in and drive-in fishing lodge on Lake St. Joseph in Northwest Ontario. The team signs in with one shared password. Leads from Meta ads, the website, and email are worked in Airtable, and the same screens run on sample data when no token is available.

Sales screens only read and write Leads (`tbl9tHyT4yTfAZJ8G`). Marketing screens only read and write Marketing Relationships (`tblXY1vIrYZbfDNcA`). Both live in the Old Post Lead Pipeline base (`appdlgaEgNpL3D6Uf`). Those ids are the defaults. `AIRTABLE_BASE_ID`, `LEADS_TABLE_ID`, and `AIRTABLE_MARKETING_TABLE_ID` override them. The Old Post base has no META Leads table. Set `AIRTABLE_META_LEADS_TABLE_ID` only if a separate table is added later. That id is then refused by both clients.

Select options (source, call outcome, close outcome, relationship type, and the rest) are loaded from the Airtable metadata API at runtime. Relationship types match the Marketing Relationships single select: Tourism Board / DMO, Outfitter / Guide, Media / Publication, Influencer / Content Creator, Fishing Club / Association, Sport Show / Event, Travel Agent / Booking Partner, Airline / Air Service, Supplier / Vendor, and Other.

Times are shown in America/Toronto.

## Demo mode

Demo mode renders sample trip enquiries and sample partners. It does not call Airtable.

```bash
cp .env.example .env.local
```

In `.env.local`:

```bash
DEMO_MODE=true
```

If `TEAM_PASSWORD` is empty, the password is `oldpost`. If `SESSION_SECRET` is empty, a demo-only signing secret is used. Do not deploy with `DEMO_MODE=true`.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The lead list refreshes about once a minute. Opening an Unread lead marks it Read and sets Read At.

Meta-only pieces (Reply on Facebook, the Meta info section, and campaign fields) show when Source is Meta or the lead actually has Meta data. Website, email, referral, phone, and other leads still have Call and Email. Reports count leads by Source.

## Demo screenshots

![Sign in](docs/screenshots/login.png)
![Leads](docs/screenshots/leads.png)
![Marketing Relationships](docs/screenshots/marketing.png)
![Reports](docs/screenshots/reports.png)

## Airtable token

1. Open [airtable.com/create/tokens](https://airtable.com/create/tokens).
2. Name the token something like `Old Post Lodge Lead Centre`.
3. Add these scopes:
   - `data.records:read`
   - `data.records:write`
   - `schema.bases:read`
4. Under Access, add **only** the Old Post Lead Pipeline base (`appdlgaEgNpL3D6Uf`). Airtable grants a token to a whole base, not one table. Sales routes still refuse every table except Leads. Marketing routes refuse every table except Marketing Relationships.
5. Create the token and copy it once. It is the `AIRTABLE_TOKEN` value. Do not commit it.

`schema.bases:read` lets the app load single-select options from `GET /v0/meta/bases/{baseId}/tables`. Missing fields are skipped instead of breaking the page. `Assigned To` is an Airtable collaborator field, so the assign list is people already present on Leads.

Source options on Leads are Meta, Website, Email, Referral, Phone, and Other.

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `AIRTABLE_TOKEN` | Server only | Airtable personal access token |
| `AIRTABLE_BASE_ID` | Server only | Defaults to `appdlgaEgNpL3D6Uf` |
| `LEADS_TABLE_ID` | Server only | Defaults to `tbl9tHyT4yTfAZJ8G` |
| `AIRTABLE_MARKETING_TABLE_ID` | Server only | Defaults to `tblXY1vIrYZbfDNcA` |
| `TEAM_PASSWORD` | Server only | Shared team password |
| `SESSION_SECRET` | Server only | Signs the `opl_session` httpOnly cookie |
| `DEMO_MODE` | Server only | `true` uses sample data and never calls Airtable |
| `MEDIA_OPTIONS_REPORT_URL` | Server only | Optional https link on the Marketing tab. Unset hides the banner |
| `AIRTABLE_META_LEADS_TABLE_ID` | Server only | Optional. Refused by both clients when set |

Do not put the token, password, or session secret in `NEXT_PUBLIC_` variables. The browser talks only to the Next.js API routes.

## Local live data

```bash
cp .env.example .env.local
```

Fill in `AIRTABLE_TOKEN`, `TEAM_PASSWORD`, and `SESSION_SECRET`. Leave `DEMO_MODE` empty. Then `npm run dev`.

## Deploy on Vercel

The app is a Next.js App Router project. Vercel detects the framework. This repository is not deployed from here.

1. Push this repository to GitHub.
2. In Vercel, choose **Add New Project** and import the repository.
3. Framework preset: Next.js. Build command `npm run build`. Output is the Next.js default.
4. Add the environment variables above for Production and Preview. Set `DEMO_MODE` to empty or `false`. Use a long random `SESSION_SECRET` (for example `openssl rand -base64 32`).
5. Deploy. Later changes on the connected branch deploy automatically.

The session cookie is `opl_session`. It is `httpOnly`, `SameSite=Lax`, and `Secure` in production. It lasts 7 days.

## Swapping the login later

The password check lives in `lib/password.ts`. A valid sign-in calls `issueSessionToken` in `lib/session.ts`, which sets a signed httpOnly cookie. Pages and API routes only ask `readSession` / `requireSession` whether that cookie is valid.

To plug in an SSO provider, replace the login route with the provider callback and issue a session (today the subject is `"team"`; it can become a user id). The lead list, lead routes, and `proxy.ts` gate can stay as they are.

## Marketing relationships

`/marketing` is a separate book for tourism boards, outfitters, media, clubs, shows, travel agents, air services, and suppliers. It does not change lead counts or sales reports. The list can be filtered by status and relationship type, and searched by organization, contact name, location, and summary. Each relationship shows when it was created (`record.createdTime`) and last updated. Last updated is the Airtable formula `Last Updated At` (`LAST_MODIFIED_TIME()`), then Last Contacted At, then the created time. That formula is read-only and is never written.

Adding a relationship writes only to Marketing Relationships. Phone, email, and website open `tel:`, `mailto:`, and the link when those fields are filled in. Delete asks for confirmation, then removes that one record.

A media-options banner appears only when `MEDIA_OPTIONS_REPORT_URL` is an http or https link. There is no built-in report link.

`DEMO_MODE=true` uses sample relationships and does not call Airtable.

## Reports

`/reports` summarizes response speed. The default range is the last 30 days. A lead counts as contacted at the earliest of Called At, Messaged At, and Emailed At. Created time is Meta Created At, then a parseable Lead Created Time, then the Airtable record time. The Source chart counts every lead by its Source value. The Meta platform chart only includes leads that have a platform. Rates show n/a when the range has no leads.

## What the desk writes

Actions update Leads only, with `typecast: true` where a select or collaborator value is sent:

- Opening an Unread lead sets Lead Status to Read, Read At, and Last Action to Marked Read, and prepends a status line to Activity Log.
- Mark as Unread sets Lead Status back to Unread and returns to the lead list.
- Call opens the `tel:` link and records Called At. It works for every lead that has a phone number.
- Reply on Facebook opens the inbox in a new tab and records Messaged At. The button is shown only for Meta leads, or leads that already have Meta data. The Airtable formula falls back to a generic inbox URL even for other sources, and that fallback is not treated as Meta data.
- Email opens `mailto:` and records Emailed At. It works for every lead that has an email address.
- Qualified, Non-Qualified (with a reason), and Closed (Won or Lost) update Lead Status.
- Estimate sent sets Estimate Sent At and, if you enter one, Estimate Amount.
- Follow-up date writes Follow-up Date.
- Add note appends a timestamped line to Notes.

Formula fields (Call, Reply on Facebook, Email Link, Open META Record, Platform Name, Days Since Lead, Follow-up Due) are read-only.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm test
```
