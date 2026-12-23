#!/bin/bash
# Poxit sender: one time set up on the Mac that will send the CRM's texts.
# It sends nothing. It copies the sender into your Library, asks for the CRM address and your own
# mobile, makes a sender key (kept in your keychain, never shown), and starts a 5 minute timer.
# Uses only what comes with macOS.
set -e
DIR="$HOME/Library/Application Support/PoxitSender"
LABEL="com.poxitflooring.sender"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
HERE="$(cd "$(dirname "$0")" && pwd)"

mkdir -p "$DIR" "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
chmod 700 "$DIR"
cp "$HERE/poxit-sender.js" "$HERE/send.applescript" "$HERE/check.applescript" "$HERE/sender.sh" "$DIR/"
chmod 700 "$DIR/sender.sh"

# 1. settings (kept if they are already there)
if [ ! -s "$DIR/config.json" ]; then
  echo "Paste the Poxit CRM API web app address (it ends in /exec), then press Return:"
  read -r API
  case "$API" in
    https://script.google.com/macros/s/*/exec) ;;
    *) echo "That does not look like the web app address. Nothing was set up."; exit 1 ;;
  esac
  echo "Your own mobile, for the test text and for alerts when a text fails (04xx xxx xxx):"
  read -r ME
  DIGITS=$(printf %s "$ME" | tr -cd '0-9')
  case "$DIGITS" in
    04????????) ME="+61${DIGITS#0}" ;;
    614????????) ME="+$DIGITS" ;;
    *) echo "That is not an Australian mobile. Nothing was set up."; exit 1 ;;
  esac
  ( umask 077; printf '{"api":"%s","me":"%s"}\n' "$API" "$ME" > "$DIR/config.json" )
  echo "Settings saved."
fi

# 2. the sender key: made here, kept in the keychain, never shown on screen
if ! security find-generic-password -s PoxitSender -a sender >/dev/null 2>&1; then
  KEY=$(openssl rand -hex 24)
  security add-generic-password -s PoxitSender -a sender -w "$KEY" -T /usr/bin/security
  printf %s "$KEY" | pbcopy
  unset KEY
  echo
  echo "A new sender key is on your clipboard (it is not shown here)."
  echo "In the Poxit CRM API script: Project Settings, Script Properties, add CRM_SENDER_KEY, paste, Save."
  echo "Press Return here once it is saved. The clipboard is cleared straight after."
  read -r _
  printf '' | pbcopy
fi

# 3. the 5 minute timer
cat > "$PLIST" <<PLISTEOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/osascript</string>
    <string>-l</string>
    <string>JavaScript</string>
    <string>$DIR/poxit-sender.js</string>
  </array>
  <key>StartInterval</key><integer>300</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/PoxitSender.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/PoxitSender.log</string>
</dict>
</plist>
PLISTEOF
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo
echo "Installed. Nothing has been sent, and nothing will be until CRM_SEND is switched on in the script."
echo "Two things to do now:"
echo "  1. System Settings, Privacy and Security, Full Disk Access: press +, then Cmd Shift G, type /usr/bin/osascript, Open, and switch it on."
echo "     (The sender reads the Messages database to check that each text was delivered.)"
echo "  2. Run:  \"$DIR/sender.sh\" check"
echo "     The Mac will ask once to let osascript control Messages. Say OK."
