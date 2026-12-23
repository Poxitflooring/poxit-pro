# CRM sending: install and switch on

Three parts. Nothing sends until the last step, and each step can be undone.

| Part | Where it lives | What it does |
| --- | --- | --- |
| `PoxitCrmDaily.gs` | the **Poxit Quotes** script (on the quote sheet) | drafts messages into the Outbox each morning |
| `PoxitCrmApi.gs` + `PoxitCrmSender.gs` | the **Poxit CRM API** script (its own project) | sends approved emails, hands approved texts to the Mac |
| `mac/` | the Mac | sends the texts from Dom's own number and checks delivery |

Rules that hold whatever the switches say: only Approved rows are ever sent, never to a Do not
contact client, never to a landline, never outside 7:30am to 7:30pm, never on Christmas Day, and a
message with a set time that is more than 4 hours late is not sent.

## Step 1. The daily rules (Poxit Quotes script)

1. Reload the Apps Script tab first. A tab left open from earlier puts old copies of the other
   files back when it saves.
2. Replace `PoxitCrmDaily.gs` with the new one. Save.
3. Run `PXD_dryRun`. It lists what tomorrow's run would draft and writes nothing.

What changes straight away, with every switch left as it is: the day before reminder is timed for
4pm, a Booked job with no calendar event gets one, a finished homeowner job gets a review request
draft, and nothing is drafted on Christmas Day. Everything it makes is still only a draft.

Switches (Script Properties on the Poxit Quotes script):

| Property | Default | On means |
| --- | --- | --- |
| `CRM_FOLLOWUPS` | off | quote follow ups are drafted on day 3, 7, 14, 30, 60 and 90, then the quote goes to Lost |
| `CRM_FOLLOW_PROOF` | on | a follow up needs a sent quote email (or Last contact on the row) to count the days from |
| `CRM_NEW_COPY` | off | the new wordings are used (five follow up lines, two review nudges, the check in). Needs Dom's yes on the words first |
| `CRM_NEWS` | blank | the one line of news for the 3 monthly check in. No news, no check in |
| `CRM_CALENDAR_WRITE` | on | the CRM makes the calendar event for a Booked job that has none |

## Step 2. The sender (Poxit CRM API script)

1. Reload the tab. Replace `Code.gs` with the new `PoxitCrmApi.gs`. Add a new script file
   `PoxitCrmSender` and paste `PoxitCrmSender.gs` into it. Save.
2. Run `CSND_dryRun`. Google asks for permission to send mail as you: allow it. The log shows
   what it would send, approve and flag. It sends nothing and changes nothing.
3. Deploy, Manage deployments, the existing web app, Edit (pencil), Version: New version, Deploy.
   Edit the existing one so the address stays the same and the phone app keeps working.
   Do step 2 before this step, or the phone app can ask for permission it does not have yet.

Switches (Script Properties on the Poxit CRM API script):

| Property | Default | Meaning |
| --- | --- | --- |
| `CRM_SEND` | off | the master switch. Off: no email goes, the Mac is handed nothing, no row is touched |
| `CRM_SENDER_KEY` | none | made by the Mac installer and pasted in by Dom. Without it the Mac cannot ask for anything |
| `CRM_SEND_HOURS` | 07:30-19:30 | messages wait outside these hours |
| `CRM_AUTO_FROM` | blank | blank: every message needs Dom's Approve. A date (2026-12-29): clean drafts made by the daily rules and dated from that day are approved by the script |

Automatic approval never covers a hand written draft, a draft of type Other, Weather change or
Payment reminder, a draft dated before the set day, or anything that has come back flagged.

## Step 3. The Mac

See `mac/README.md`. Install, `sender.sh check`, `sender.sh test`.

## Step 4. Switch on

1. Look at the Outbox. Everything that says Approved will go the moment sending is on. Skip
   anything already dealt with by hand.
2. Set `CRM_SEND` to `on`. Run `CSND_setup` once (the 10 minute timer for emails and flags).
3. Watch the first texts arrive. Each Outbox row turns to Sent with the time and how it went.

## Switching off

* Everything: `CRM_SEND` = `off`. Nothing more is sent from anywhere.
* The Mac only: `sender.sh pause`.
* The email timer: run `CSND_stop`.

## What comes back to Dom

A row that needs him goes back to Drafted with the reason in capitals, shows first and in red in
the app, and is never sent or approved by the script again until he approves it himself:

| Flag | Meaning |
| --- | --- |
| `SEND FAILED` | it did not go (the reason follows) |
| `NOT DELIVERED` | an iMessage was sent and was still not delivered 3 hours later |
| `TOO LATE` | it had a set time and that time passed by more than 4 hours |
| `LANDLINE`, `NO NUMBER`, `NO EMAIL`, `EMPTY` | it cannot be sent as it stands |
| `DO NOT CONTACT` | the client is marked Do not contact |
| `NO CLIENT` | the client row behind the message could not be read, so it was not sent |

## Known limits

* The Mac has to be on, awake, online and signed in to Messages. Asleep means late, and a late
  4pm reminder is dropped as TOO LATE instead of going the next morning.
* If a job is moved after its confirmation or reminder was approved, skip that message in the
  Outbox. The sender does not know the date changed.
* The Mac part has only been tested with a stand in for the Mac. `sender.sh check` and
  `sender.sh test` are the real test.
