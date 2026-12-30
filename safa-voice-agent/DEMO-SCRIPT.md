# Demo video script (< 3 minutes, English)

**0:00–0:15 — Hook (on camera / voiceover)**
"Clinics miss calls every day. This is Safa — an AI receptionist built on
Twilio Conversation Relay. Let's call her."

**0:15–1:30 — Live call (screen: phone dialing the Twilio number, speaker on)**
- Safa greets and lists services.
- Caller: "Hi, I need a dental cleaning."
- Safa offers four time slots.
- Caller: "Tomorrow at 10, please."
- Safa asks for a name. Caller: "Sara."
- Safa confirms with booking code SF-XXXX and mentions the SMS reminder.

**1:30–2:15 — Second call: FAQ + handoff**
- Caller: "How much is an eye exam?" → Safa answers prices.
- Caller: "Actually, can I speak to a human?" → Safa transfers.

**2:15–2:50 — How it works (screen: README diagram + code)**
"Twilio Conversation Relay streams the call over WebSocket to a tiny
Node server. The dialogue engine books with zero API keys, so it never
fails mid-call. Tests included, MIT licensed."

**2:50–3:00 — Close**
"Safa: every call answered, every patient booked. Thanks for watching."
