-- Poxit sender: asks Messages which accounts it has. Sends nothing.
tell application "Messages"
	set n1 to count of (accounts whose service type = iMessage)
	set n2 to count of (accounts whose service type = SMS)
end tell
if n2 is 0 then
	return "iMessage accounts: " & n1 & ", SMS accounts: 0. Turn on Text Message Forwarding for this Mac on the iPhone or green bubble numbers will fail"
end if
return "iMessage accounts: " & n1 & ", SMS accounts: " & n2
