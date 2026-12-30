# Safa — Voice Booking Agent (Twilio Conversation Relay)

Safa is an English-speaking AI receptionist for a clinic. Callers phone a
Twilio number, talk naturally, and Safa books a real appointment — service,
time slot, name, and a confirmation code — in under a minute. She also
answers prices and opening hours, and hands off to a human on request.

Built for the **Twilio Voice AI Hackathon** (Voice Agent track).

## How it works

```
Caller ──► Twilio number ──► POST /voice (TwiML <ConversationRelay>)
                                  │  WebSocket wss://HOST/relay
                                  ▼
                         server.js ──► agent.js (booking brain)
```

- **Twilio Conversation Relay** handles speech-to-text, text-to-speech,
  and barge-in (interruptions).
- **agent.js** is a dependency-free dialogue engine: intent detection,
  slot filling (service → time → name), FAQ answers, human handoff, and
  deterministic confirmation codes. It runs with **no API keys**, so the
  demo never breaks because a model quota ran out.
- **server.js** is a tiny Node HTTP + WebSocket server. On a completed
  booking it logs the booking (production hook: send an SMS confirmation
  with the Twilio REST API).

## Run locally

```bash
npm install
npm test          # dialogue engine tests, no keys needed
npm start         # listens on :8080, POST /voice, WS /relay, GET /health
```

## Connect a Twilio number

1. Deploy anywhere with a public HTTPS/WSS endpoint (Render, Railway,
   Fly.io free tiers work). Set `PUBLIC_HOST` to your public hostname.
2. In the Twilio Console, buy/assign a voice number and set its
   **"A call comes in"** webhook to `https://YOUR_HOST/voice` (POST).
3. Call the number and say: *"I need a dental cleaning tomorrow at 10."*

## Try these phrases

- "Book a physiotherapy session today at 4"
- "How much does an eye exam cost?"
- "What are your opening hours?"
- "Speak to a human"

## Environment

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | no | Listen port (default 8080) |
| `PUBLIC_HOST` | yes in prod | Public hostname used in the Relay WSS URL |
| `OPENAI_API_KEY` | no | Optional LLM reply polishing |

## License

MIT — see LICENSE.
