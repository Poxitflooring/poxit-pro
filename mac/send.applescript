-- Poxit sender: sends one text through Messages.
-- osascript send.applescript "+61400000000" "the text" "iMessage"   (or "SMS")
-- SMS needs Text Message Forwarding switched on for this Mac on the iPhone.
on run argv
	set theNumber to item 1 of argv
	set theText to item 2 of argv
	set theKind to item 3 of argv
	tell application "Messages"
		if theKind is "SMS" then
			set theAccount to 1st account whose service type = SMS
		else
			set theAccount to 1st account whose service type = iMessage
		end if
		set theBuddy to participant theNumber of theAccount
		send theText to theBuddy
	end tell
	return "ok"
end run
