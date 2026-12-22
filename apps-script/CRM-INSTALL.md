# Poxit CRM: install

Two Apps Script projects, both separate from the quote tool's own scripts.

## 1. Quote sheet script (Extensions > Apps Script in the quote sheet)
- `PoxitCrmSync.gs`: copies quotes and Paid ticks into Notion Clients and Jobs every 10 minutes. Live since 13 Dec.
- `PoxitCrmDaily.gs`: once a day (about 6:40am) drafts texts into the Notion Outbox. Drafts only, nothing is sent.
  Payment reminders, review requests (Review = Approved only), Care Plan check ins at 12 months, and the
  contract and deposit check before a booked start. Quote follow ups are built but OFF.
- `PoxitCrmBackfill.gs` (optional): loads every older quote in Sheet1 into Clients and Jobs. Already run on
  14 Dec 2026, so running it again changes nothing. Only needed if old quotes are ever re-imported.

Install or update:
1. Quote sheet > Extensions > Apps Script. For each file: click it if it is there already (or + > Script and give it the
   same name), select all, paste the new copy, Save.
2. Project Settings > Script Properties must have `NOTION_TOKEN` (the Poxit CRM integration secret). Already there.
3. Run `PXD_dryRun` and approve the Calendar permission. The CRM Sync tab lists what it would draft.
4. Run `PXD_setup` once. It installs the daily trigger.

Optional Script Properties: `CRM_FOLLOWUPS` = `on` restarts quote follow ups. `CRM_PAY_DAYS` (default 3) and
`CRM_GATE_DAYS` (default 7) change the timing. `CRM_CALENDAR` (default dominic@poxitflooring.com.au).

## 2. Phone app backend (its own Apps Script project)
`PoxitCrmApi.gs`. The quote sheet's script already owns doGet and doPost, so this one lives on its own.
1. Go to script.google.com > New project. Name it Poxit CRM API.
2. Delete what's in Code.gs, paste PoxitCrmApi.gs, save.
3. Project Settings > Script Properties: `NOTION_TOKEN` (same secret as above) and `CRM_PIN` (6 or more characters, your choice).
4. Run `CAPI_check` once and approve the permissions. The log should say OK and the number of jobs.
5. Deploy > New deployment > type Web app. Execute as: Me. Who has access: Anyone. Deploy and copy the Web app URL.

### Updating the backend (CRM app v2, Dec 2026)
Version 2 adds job costing and the 20% charity calc per job, invoices and quotes from the quote sheet on each job card,
and the Leads and Outreach tab. To turn them on:
1. Open the Poxit CRM API project, select all in Code.gs, paste the new PoxitCrmApi.gs, Save.
2. Run `CAPI_check` once. Approve the new Google Sheets permission (it only READS the quote sheet).
3. Deploy > Manage deployments > pencil on the existing deployment > Version: New version > Deploy.
   Keep the same deployment so the URL on the phone does not change.
The app still works on the old backend; the new tabs just stay empty until this is done.
Optional Script Property: `QUOTE_SHEET_ID` if the quote sheet ever moves.

## 3. Phone
Try it first with made up clients: add `?demo` to the app link. Open https://poxitflooring.github.io/poxit-pro/crm/ in Safari, paste the Web app URL and the PIN, Connect.
Then Share > Add to Home Screen.

## Rules the scripts enforce
- A job can't be Booked unless Contract signed and Deposit paid are both ticked.
- Deposit paid and Final paid only come from the Invoices tab (via the sync). Void invoices are ignored.
- Rosemary is always Do not contact, and Outbox texts to Do not contact clients can't be approved or drafted.
- The app reads the quote sheet but never writes to it: invoices and Paid ticks stay in the quote tool.
- Cost lines can be added or changed but never deleted (set Qty to 0). Lines Dom saves are Checked; unticked lines show as estimates.
- Leads: an Opted out lead is ticked Do not contact and the app can't untick it. The app only logs contacts, it never messages anyone.
- Nothing sends texts or email. The daily script only writes Drafted rows; approving one in the app only marks it
  Approved for the Mac to send.
- Client texts: no hyphens or dashes, no apologising, no "best price", no bank details (they point to the invoice).

## Tests
`TZ=Australia/Brisbane node tests/crm-test.js` (sync, backfill, daily drafts, API) and
`node tests/crm-app-test.js` (phone app, needs `npm install --no-save jsdom`). Both use made up clients only.
Checks against real client data are kept off this public repo.
