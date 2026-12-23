#!/bin/bash
# Poxit sender: the handful of things you can ask it from Terminal.
#   sender.sh check      looks at every part and sends nothing
#   sender.sh test       sends one test text to your own number
#   sender.sh pause      stops this Mac sending (the CRM keeps drafting)
#   sender.sh resume
#   sender.sh status     the last run and the end of the log
#   sender.sh uninstall
DIR="$HOME/Library/Application Support/PoxitSender"
LABEL="com.poxitflooring.sender"
LOG="$HOME/Library/Logs/PoxitSender.log"

# check and test are run by the timer job itself, so they use exactly the same
# permissions as a real send. This only leaves the request and waits for the answer.
ask() {
  rm -f "$DIR/result.txt"
  printf %s "$1" > "$DIR/mode.txt"
  launchctl kickstart "gui/$(id -u)/$LABEL" >/dev/null 2>&1
  n=0
  while [ ! -s "$DIR/result.txt" ] && [ "$n" -lt "$2" ]; do sleep 2; n=$((n + 2)); done
  if [ -s "$DIR/result.txt" ]; then cat "$DIR/result.txt"; echo
  else echo "No answer after $2 seconds. If the Mac is asking a question on screen, answer it and run this again. The log is at $LOG"; fi
}

case "$1" in
  check) ask check 120 ;;
  test) ask test 300 ;;
  pause) printf yes > "$DIR/paused"; echo "Paused. Nothing will be sent from this Mac until you run: sender.sh resume" ;;
  resume) rm -f "$DIR/paused"; echo "Running again." ;;
  status) cat "$DIR/last-run.txt" 2>/dev/null; echo; tail -n 20 "$LOG" 2>/dev/null ;;
  uninstall)
    launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null
    rm -f "$HOME/Library/LaunchAgents/$LABEL.plist"
    security delete-generic-password -s PoxitSender -a sender >/dev/null 2>&1
    echo "Removed the timer and the key. The folder $DIR is left in place. Take CRM_SENDER_KEY out of the script's properties too." ;;
  *) echo "Use: sender.sh check | test | pause | resume | status | uninstall" ;;
esac
