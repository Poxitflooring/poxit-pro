# Poxit CRM: install

Two scripts, both separate from the quote tool's scripts.

## 1. Quote sync (in the quote sheet's Apps Script)
`PoxitCrmSync.gs`. Copies quotes and Paid ticks into Notion Clients and Jobs every 10 minutes.
1. Quote sheet > Extensions > Apps Script > + > Script, name it PoxitCrmSync, paste the file, save.
2. Project Settings > Script Properties > `NOTION_TOKEN` = the Poxit CRM integration secret.
3. Run `PXC_dryRun`, check the CRM Sync tab, then run `PXC_setup`.

## 2. Phone app backend (its own Apps Script project)
`PoxitCrmApi.gs`. The quote sheet's script already owns doGet and doPost, so this one lives on its own.
1. Go to script.google.com > New project. Name it Poxit CRM API.
2. Delete what's in Code.gs, paste PoxitCrmApi.gs, save.
3. Project Settings > Script Properties: `NOTION_TOKEN` (same secret as above) and `CRM_PIN` (6 or more characters, your choice).
4. Run `CAPI_check` once and approve the permissions. The log should say OK and the number of jobs.
5. Deploy > New deployment > type Web app. Execute as: Me. Who has access: Anyone. Deploy and copy the Web app URL.

## 3. Phone
Open https://poxitflooring.github.io/poxit-pro/crm/ in Safari, paste the Web app URL and the PIN, Connect.
Then Share > Add to Home Screen.

## Rules the backend enforces
- A job can't be Booked unless Contract signed and Deposit paid are both ticked.
- Deposit paid and Final paid only come from the Invoices tab (via the sync).
- Rosemary is always Do not contact, and Outbox texts to Do not contact clients can't be approved.
- Nothing sends texts or email. Approving an Outbox text only marks it Approved for the Mac to send.

Tests are kept off this public repo because they use real client data.
