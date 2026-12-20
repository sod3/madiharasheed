const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { once } = require('node:events');
const nodemailer = require('nodemailer');
const botid = require('botid/server');

const endpoint = require.resolve('../api/speaking-inquiry');
const recipient = 'team@madiharasheed.com';
const inquiry = {
  '_honey': '',
  'full-name': 'Example Visitor',
  'email': 'visitor+event@example.org',
  'phone': '+92 300 1234567',
  'organisation': 'Example Organisation',
  'event-website': 'https://example.org/event',
  'event-name': 'Example Event',
  'event-date': '2027-05-12',
  'location': 'Online',
  'audience': '200 students and educators',
  'topic': 'Leadership\nand growth',
  'format': 'Q&A session',
  'speaking-duration': '45',
  'estimated-budget': '1250.50',
  'budget-currency': 'USD',
  'costs-travel': 'Yes',
  'context': 'Please share your availability.',
  'equipment-wireless-microphone': 'Yes',
  'equipment-photography': 'Yes',
  'equipment-projector': 'Yes',
  'equipment-clicker': 'Yes',
  'equipment-table-chair': 'Yes',
  'privacy-consent': 'on'
};

async function startEndpoint(t, configured = true) {
  let handler;
  const server = createServer((req, res) => handler(req, res));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;

  const settings = {
    SPEAKING_SMTP_HOST: 'smtp.example.org',
    SPEAKING_SMTP_PORT: '465',
    SPEAKING_SMTP_USER: 'test-user',
    SPEAKING_SMTP_PASSWORD: configured ? 'dummy-smtp-password' : '',
    SPEAKING_SMTP_FROM: recipient,
    SPEAKING_ALLOWED_ORIGINS: origin
  };
  for (const [key, value] of Object.entries(settings)) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }

  const services = {
    smtpReady: true,
    smtpAccepted: true,
    smtpError: false,
    botError: false,
    botResult: { isHuman: true, isBot: false, isVerifiedBot: false, bypassed: false }
  };
  const verify = t.mock.fn(async () => {
    if (!services.smtpReady) throw new Error('SMTP unavailable');
    return true;
  });
  const sendMail = t.mock.fn(async () => {
    if (services.smtpError) throw new Error('SMTP send failed');
    return { accepted: services.smtpAccepted ? [recipient] : [] };
  });
  const transport = t.mock.method(nodemailer, 'createTransport', () => ({ verify, sendMail }));

  const verifyBot = t.mock.method(botid, 'checkBotId', async options => {
    assert.equal(options.advancedOptions.checkLevel, 'basic');
    assert.equal(options.developmentOptions.isDevelopment, false);
    if (services.botError) throw new Error('BotID unavailable');
    return services.botResult;
  });

  delete require.cache[endpoint];
  handler = require(endpoint);
  t.after(() => { delete require.cache[endpoint]; });

  const url = `${origin}/api/speaking-inquiry/`;
  const submit = (payload, headers = {}) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
    body: JSON.stringify(payload)
  });
  return { url, submit, services, verify, sendMail, transport, verifyBot, get: () => fetch(url) };
}

test('missing credentials keep submissions unavailable', async t => {
  const { get, submit, transport } = await startEndpoint(t, false);
  assert.deepEqual(await (await get()).json(), { ready: false });
  assert.equal((await submit(inquiry)).status, 503);
  assert.equal(transport.mock.callCount(), 0);
});

test('invalid SMTP credentials also keep submissions unavailable', async t => {
  const { get, services, verify, sendMail } = await startEndpoint(t);
  services.smtpReady = false;
  const response = await get();
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { ready: false });
  assert.equal(verify.mock.callCount(), 1);
  assert.equal(sendMail.mock.callCount(), 0);
});

test('the configured endpoint sends every inquiry field to the fixed recipient', async t => {
  const { get, submit, transport, sendMail, verifyBot } = await startEndpoint(t);
  const readiness = await get();
  assert.deepEqual(await readiness.json(), { ready: true });
  assert.equal(readiness.headers.get('cache-control'), 'no-store');
  const transportOptions = transport.mock.calls[0].arguments[0];
  assert.equal(transportOptions.secure, true);
  assert.equal(transportOptions.tls.rejectUnauthorized, true);

  const response = await submit(inquiry);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(verifyBot.mock.callCount(), 1);
  assert.equal(sendMail.mock.callCount(), 1);

  const message = sendMail.mock.calls[0].arguments[0];
  assert.equal(message.to, recipient);
  assert.equal(message.from.address, recipient);
  assert.equal(message.replyTo, inquiry.email);
  assert.equal(message.subject, 'New Speaking Invitation – Madiha Rasheed');
  for (const line of [
    'Full name: Example Visitor', 'Email address: visitor+event@example.org', 'Phone number: +92 300 1234567',
    'Organisation: Example Organisation', 'Event website or link: https://example.org/event', 'Event name: Example Event',
    'Proposed event date: 2027-05-12', 'Event location (or online): Online', 'Expected audience size and type: 200 students and educators',
    'Talk topic or theme: Leadership\nand growth', 'Preferred format: Q&A session', 'Speaking duration (minutes): 45',
    'Estimated event budget: 1250.50', 'Budget currency: USD', 'Travel covered: Yes', 'Accommodation covered: No',
    'Additional information: Please share your availability.', 'Wireless microphone: Yes', 'Professional photography: Yes',
    'Professional videography: No', 'Projector for slides: Yes', 'Wireless slide clicker: Yes', 'Podium: No',
    'Table & chair on stage: Yes', 'Privacy consent: Yes'
  ]) assert.ok(message.text.includes(line), `Missing email detail: ${line}`);
});

test('invalid, oversized and cross-origin submissions cannot reach SMTP', async t => {
  const { submit, sendMail, verifyBot } = await startEndpoint(t);
  const invalid = [
    { 'full-name': ' ' }, { email: 'visitor@example.org\r\nBcc: attacker@example.com' },
    { phone: '--------- ' }, { 'event-date': '2027-02-29' }, { 'event-website': 'javascript:alert(1)' },
    { format: 'Unrecognised' }, { 'speaking-duration': '17' }, { 'estimated-budget': '-1' }, { 'budget-currency': 'ABC' },
    { 'privacy-consent': undefined }, { 'equipment-clicker': 'anything' }, { '_honey': 'bot' },
    { to: 'attacker@example.org' }
  ];
  for (const changes of invalid) assert.equal((await submit({ ...inquiry, ...changes })).status, 400, JSON.stringify(changes));
  assert.equal((await submit({ ...inquiry, context: 'a'.repeat(70000) })).status, 413);
  assert.equal((await submit(inquiry, { Origin: 'https://example.com' })).status, 403);
  assert.equal((await submit(inquiry, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal(verifyBot.mock.callCount(), 0);
  assert.equal(sendMail.mock.callCount(), 0);
});

test('bot verification and SMTP failures never report successful submission', async t => {
  const { submit, services, verifyBot, sendMail } = await startEndpoint(t);
  const human = services.botResult;
  for (const result of [
    { ...human, isHuman: false, isBot: true }, { ...human, isVerifiedBot: true }, { ...human, bypassed: true }
  ]) {
    services.botResult = result;
    const response = await submit(inquiry);
    assert.equal(response.status, 403);
    assert.equal((await response.json()).success, false);
  }
  services.botError = true;
  assert.equal((await submit(inquiry)).status, 503);
  assert.equal(verifyBot.mock.callCount(), 4);
  assert.equal(sendMail.mock.callCount(), 0);

  services.botError = false;
  services.botResult = human;
  services.smtpAccepted = false;
  const refused = await submit(inquiry);
  assert.equal(refused.status, 502);
  assert.equal((await refused.json()).success, false);
  services.smtpError = true;
  const error = await submit(inquiry);
  assert.equal(error.status, 502);
  assert.equal((await error.json()).success, false);
});
