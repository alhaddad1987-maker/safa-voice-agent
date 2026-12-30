import assert from 'node:assert';
import { newSession, respond } from '../agent.js';
let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok -', name); };

check('booking end to end', () => {
  const s = newSession();
  assert.match(respond(s, '').reply, /Safa/);
  assert.match(respond(s, 'I need a dental cleaning').reply, /4 PM/);
  assert.match(respond(s, 'tomorrow at 10').reply, /name/i);
  const r = respond(s, 'My name is Sara');
  assert.equal(r.action, 'booked');
  assert.match(r.reply, /SF-\d{4}/);
  assert.equal(s.booked.service.id, 'dental');
});
check('service and slot in one sentence', () => {
  const s = newSession(); respond(s, '');
  assert.match(respond(s, 'book physiotherapy today at 4').reply, /name/i);
});
check('faq and human handoff', () => {
  const s = newSession(); respond(s, '');
  assert.match(respond(s, 'how much does it cost?').reply, /dinars/);
  assert.equal(respond(s, 'speak to a human').action, 'transfer');
});
check('fallback then recovery', () => {
  const s = newSession(); respond(s, '');
  assert.match(respond(s, 'blabla').reply, /did not catch/);
  assert.match(respond(s, 'general checkup').reply, /checkup/);
});
console.log(`\n${passed} tests passed`);
