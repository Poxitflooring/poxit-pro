# Xero link: setup (about 10 minutes at the computer)

`PoxitXero.gs` pushes company invoices from the Invoices tab into Xero and ticks them Paid when Xero shows them paid.
Nothing is written to Xero until Script Property `XERO_LIVE` is `on`. Tests: `TZ=Australia/Brisbane node tests/xero-test.js`.

## 1. Add the script

1. Open the quote sheet, Extensions, Apps Script (project "Poxit Quotes"). Reload the tab first if it has been open a while.
2. Add a script file called `PoxitXero` and paste in `apps-script/PoxitXero.gs`. Save.
3. Run `PXX_dryRun`. It needs no Xero connection. The "Xero Sync" tab lists what would be pushed and what is held, with the reason.

## 2. Make the Xero app (Dom does these clicks)

1. Go to developer.xero.com, sign in with the Xero login, My Apps, New app.
2. Name: Poxit CRM. Integration type: Web app. Company URL: https://poxitflooring.com.au
3. Redirect URI: run `PXX_authUrl` once and copy the "Redirect URI" line from the log. It ends in `/usercallback`.
4. Create the app. On its Configuration page copy the Client id, and generate a Client secret.
5. In Apps Script, Project Settings, Script Properties, add `XERO_CLIENT_ID` and `XERO_CLIENT_SECRET`. Type them in yourself. They never go in the repo, Notion or a chat.

The app sits on Xero's free Starter plan (one organisation connected).

## 3. Connect

1. Run `PXX_authUrl` and open the long link from the log.
2. Pick POXIT FLOORING PTY LTD only, and allow access. The page should say "Connected to POXIT FLOORING PTY LTD".
3. Run `PXX_check`. It names the organisation and the sales account (200 unless `XERO_ACCOUNT` says otherwise).

## 4. Go live

1. Run `PXX_dryRun` again and read the "Xero Sync" tab. Fix or void anything held that should not be.
2. In Xero: Settings, Invoice settings, Invoice reminders: on, at 3, 7, 14 and 21 days overdue. Reminders email the client, so switch them on only once the unpaid invoices in the list are right.
3. Add Script Property `XERO_LIVE` = `on`, then run `PXX_sync` once. It pushes at most 10 invoices a run.
4. Run `PXX_setup` once for the hourly timer.

## Switching it off

Set `XERO_LIVE` to `off` (stops all writes), or run `PXX_disconnect` (forgets the connection). Nothing in Xero is deleted by this script.

## What it will not push

Void rows, invoices on a Sole Trader quote, anything dated before `XERO_START` (2026-09-28), a number used on more than one row,
two unpaid invoices of the same type on one quote, a job total that does not match the saved quote, and a number already in Xero
for a different amount. Each is logged as held with the reason. Put `force` in the row's "Xero status" cell to push one anyway.
