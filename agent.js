// Safa — English voice booking agent logic.
// Pure, dependency-free, and fully testable without any API keys.

export const SERVICES = [
  { id: 'checkup', name: 'general checkup', minutes: 30, price: 15 },
  { id: 'dental', name: 'dental cleaning', minutes: 45, price: 20 },
  { id: 'physio', name: 'physiotherapy', minutes: 60, price: 25 },
  { id: 'eye', name: 'eye exam', minutes: 30, price: 12 },
];

export const SLOTS = [
  { id: 'today-16', label: 'today at 4 PM' },
  { id: 'today-18', label: 'today at 6 PM' },
  { id: 'tomorrow-10', label: 'tomorrow at 10 AM' },
  { id: 'tomorrow-13', label: 'tomorrow at 1 PM' },
];

const has = (text, words) => words.some((w) => text.toLowerCase().includes(w));

function pickService(text) {
  const t = text.toLowerCase();
  if (has(t, ['dental', 'teeth', 'tooth'])) return SERVICES[1];
  if (has(t, ['physio', 'back pain', 'knee', 'shoulder'])) return SERVICES[2];
  if (has(t, ['eye', 'vision', 'glasses'])) return SERVICES[3];
  if (has(t, ['checkup', 'check-up', 'general', 'doctor'])) return SERVICES[0];
  return null;
}

function pickSlot(text) {
  const t = text.toLowerCase();
  if (has(t, ['tomorrow']) && has(t, ['10', 'ten'])) return SLOTS[2];
  if (has(t, ['tomorrow']) && has(t, ['1', 'one'])) return SLOTS[3];
  if (has(t, ['6', 'six'])) return SLOTS[1];
  if (has(t, ['4', 'four'])) return SLOTS[0];
  if (has(t, ['10', 'ten'])) return SLOTS[2];
  if (has(t, ['today'])) return SLOTS[0];
  if (has(t, ['tomorrow'])) return SLOTS[2];
  return null;
}

function confirmationCode(seed) {
  let h = 0;
  for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 'SF-' + String(1000 + (h % 9000));
}

export function newSession() {
  return { service: null, slot: null, name: null, stage: 'greet', booked: null };
}

const slotList = SLOTS.map((s) => s.label).join(', ');

// One conversational turn. Returns { reply, action } where action is
// null | 'booked' | 'transfer' | 'end'.
export function respond(session, userText = '') {
  const text = String(userText).trim();
  const t = text.toLowerCase();

  if (session.stage === 'greet' && !text) {
    session.stage = 'service';
    return { reply: "Hello, this is Safa from Noor Clinic. I can book your appointment right now. What do you need today: a general checkup, dental cleaning, physiotherapy, or an eye exam?", action: null };
  }
  if (has(t, ['human', 'agent', 'real person', 'reception'])) {
    return { reply: 'Of course. I will transfer you to our front desk now. Please hold for a moment.', action: 'transfer' };
  }
  if (has(t, ['price', 'cost', 'how much'])) {
    return { reply: 'A general checkup is 15 dinars, dental cleaning 20, physiotherapy 25, and an eye exam 12. Shall I book one for you?', action: null };
  }
  if (has(t, ['hours', 'open', 'when do you'])) {
    return { reply: 'We are open every day from 9 AM to 9 PM. Would you like me to book an appointment?', action: null };
  }
  if (has(t, ['bye', 'goodbye', 'no thanks', "that's all"])) {
    return { reply: 'Thank you for calling Noor Clinic. Goodbye!', action: 'end' };
  }

  if (!session.service) {
    const s = pickService(text);
    if (s) {
      session.service = s;
      const slot = pickSlot(text);
      if (slot) {
        session.slot = slot;
        session.stage = 'name';
        return { reply: `Perfect, a ${s.name} ${slot.label}. May I have your first name for the booking?`, action: null };
      }
      session.stage = 'slot';
      return { reply: `Great, a ${s.name}. We have ${slotList}. Which time suits you?`, action: null };
    }
    return { reply: 'Sorry, I did not catch that. You can say: book a dental cleaning, what are your prices, or speak to a human.', action: null };
  }

  if (!session.slot) {
    const slot = pickSlot(text);
    if (slot) {
      session.slot = slot;
      session.stage = 'name';
      return { reply: `Perfect, ${slot.label}. May I have your first name for the booking?`, action: null };
    }
    return { reply: `We have ${slotList}. Which time suits you?`, action: null };
  }

  if (!session.name) {
    const name = text.replace(/^(my name is|i am|i'm)\s+/i, '').split(/\s+/)[0];
    if (name) {
      session.name = name;
      session.booked = { name, service: session.service, slot: session.slot,
        code: confirmationCode(name + session.service.id + session.slot.id) };
      session.stage = 'done';
      const b = session.booked;
      return { reply: `All set, ${b.name}. Your ${b.service.name} is booked for ${b.slot.label}. Your confirmation code is ${b.code}. We will send an SMS reminder. Anything else?`, action: 'booked' };
    }
    return { reply: 'May I have your first name for the booking?', action: null };
  }

  return { reply: 'Is there anything else I can help you with?', action: null };
}
