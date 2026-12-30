// Safa — Twilio Conversation Relay voice agent server.
// No keys required to run locally: the built-in rule engine
// (agent.js) handles the whole booking. Set OPENAI_API_KEY to optionally
// polish replies with an LLM; if the call fails, the rule reply is used.
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { newSession, respond } from './agent.js';

const PORT = process.env.PORT || 8080;
const PUBLIC_HOST = process.env.PUBLIC_HOST || `localhost:${PORT}`;

function twiml() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <ConversationRelay url="wss://${PUBLIC_HOST}/relay"
      welcomeGreeting="Hello, this is Safa from Noor Clinic. I can book your appointment right now."
      language="en-US" ttsProvider="ElevenLabs" voice="21m00Tcm4TlvDq8ikWAM" />
  </Connect>
</Response>`;
}

const server = http.createServer((req, res) => {
  if (req.url === '/voice' || req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/xml' });
    return res.end(twiml());
  }
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, agent: 'safa' }));
  }
  res.writeHead(404).end('not found');
});

const wss = new WebSocketServer({ server, path: '/relay' });

wss.on('connection', (ws) => {
  const session = newSession();
  const say = (text, last = true) =>
    ws.send(JSON.stringify({ type: 'text', token: text, last }));

  ws.on('message', async (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'setup') {
      const { reply } = respond(session, '');
      say(reply);
    } else if (msg.type === 'prompt' && msg.voicePrompt) {
      const { reply, action } = respond(session, msg.voicePrompt);
      say(reply);
      if (action === 'booked') {
        console.log('BOOKED', JSON.stringify(session.booked));
        // Production hook: send SMS confirmation via Twilio REST here.
      }
      if (action === 'end' || action === 'transfer') {
        ws.send(JSON.stringify({ type: 'end', handoffData: JSON.stringify({ action }) }));
      }
    } else if (msg.type === 'interrupt') {
      // Caller barged in; Conversation Relay already stopped TTS.
    }
  });
});

server.listen(PORT, () => console.log(`Safa listening on :${PORT}  (POST /voice, WS /relay)`));
