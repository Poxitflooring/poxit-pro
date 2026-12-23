# Poxit sender (the Mac part of the CRM)

Sends the CRM's **approved** texts from Dom's own number, through Messages on the Mac, checks each
one was delivered, and writes the result back to the Outbox. Emails are sent by the script
(`apps-script/PoxitCrmSender.gs`), not by the Mac.

Nothing here sends anything until Script Property `CRM_SEND` is `on` in the Poxit CRM API script.

## What you need

* The Mac signed in to Messages with Dom's Apple ID, and left on, awake and online. A sleeping
  Mac sends nothing. A text with a set time (the 4pm reminder) that is more than 4 hours late is
  not sent at all: it comes back in the Outbox as TOO LATE.
* On the iPhone: Settings, Messages, Text Message Forwarding, switched on for this Mac. Without it
  only blue bubble (iMessage) numbers can be reached.
* The server side installed first: see `apps-script/SENDER-INSTALL.md`.

## Install (about 10 minutes, Dom at the Mac)

1. Open Terminal and run `bash install.sh` from this folder.
2. It asks for the Poxit CRM API web app address (ends in `/exec`) and your own mobile.
3. It makes a sender key, keeps it in the keychain and puts it on the clipboard. Paste it into the
   Poxit CRM API script as Script Property `CRM_SENDER_KEY`, save, then press Return in Terminal.
   The key is never shown on screen and the clipboard is cleared afterwards.
4. System Settings, Privacy and Security, Full Disk Access: press +, then Cmd Shift G, type
   `/usr/bin/osascript`, Open, switch it on. The sender reads the Messages database (read only) to
   see whether each text was delivered. Without this it sends nothing at all.
   This lets any script run with osascript on this Mac read protected files, so only do it on a
   Mac that only you use.
5. Run `"$HOME/Library/Application Support/PoxitSender/sender.sh" check`. The Mac asks once to let
   osascript control Messages: say OK. All five lines should say OK. Nothing is sent.
6. Run the same with `test`. One text goes to your own number and the answer says how it went.

## Day to day

| Command | What it does |
| --- | --- |
| `sender.sh check` | Looks at every part, sends nothing |
| `sender.sh test` | One test text to your own number |
| `sender.sh pause` / `resume` | Stops and starts this Mac sending |
| `sender.sh status` | The last run and the end of the log |
| `sender.sh uninstall` | Removes the timer and the key |

The log is `~/Library/Logs/PoxitSender.log`. The off switch for everything is `CRM_SEND` = `off`.

## How it decides

* It only sends what the CRM hands over: Approved, due, inside sending hours (7:30am to 7:30pm),
  an Australian mobile, the client not marked Do not contact, at most 5 at a time.
* Each text is written in `ledger.json` before it is sent. A text in the ledger is never sent a
  second time, whatever happens to the internet or the Mac in between.
* iMessage first, unless the last message with that number was an SMS. If the first way fails for
  certain, the other way is tried once.
* Delivered, or sent as SMS: the Outbox row becomes Sent with the time.
* Sent but not delivered within a minute: the row becomes Sent with "not delivered yet". The Mac
  keeps looking for 3 hours, then adds "Delivered", or hands the row back as NOT DELIVERED.
* Failed both ways: the row goes back to Drafted as SEND FAILED with the reason.
* For NOT DELIVERED and SEND FAILED, Dom also gets a text on his own number.

## Not proven yet

The decisions above are covered by `tests/mac-sender-test.js` with a stand in for the Mac. What
has NOT been run anywhere is the Mac itself: Messages taking a text from a script, the Messages
database columns on this version of macOS, the keychain read from the timer, and the two
permissions. That is what `check` and `test` are for. Do both before `CRM_SEND` goes on, and send
the first real client text while watching it.

Known soft spot: the very first text to a brand new green bubble number can be refused by Messages
when it comes from a script. It comes back as SEND FAILED and can be sent by hand.
