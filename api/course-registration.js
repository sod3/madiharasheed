const nodemailer = require('nodemailer');
const { checkBotId } = require('botid/server');
const { RECIPIENT, isEmail } = require('../lib/speaking-inquiry');
const { validateCourse, courseEmail } = require('../lib/course-registration');

const MAX_BODY_BYTES = 64 * 1024;
const UNAVAILABLE = 'Online submission is temporarily unavailable. Please email team@madiharasheed.com directly.';
const SEND_FAILED = 'We could not send your course registration. Please try again or email team@madiharasheed.com directly.';
const VERIFY_FAILED = 'Security verification was unsuccessful. Please try again or email team@madiharasheed.com directly.';

function loadConfig() {
  const host = process.env.SPEAKING_SMTP_HOST?.trim();
  const port = process.env.SPEAKING_SMTP_PORT?.trim();
  const user = process.env.SPEAKING_SMTP_USER?.trim();
  const password = process.env.SPEAKING_SMTP_PASSWORD;
  const sender = process.env.SPEAKING_SMTP_FROM?.trim() || RECIPIENT;
  if (!host || !['465', '587'].includes(port) || !user || !password || !isEmail(sender)) return null;

  const originList = process.env.SPEAKING_ALLOWED_ORIGINS || 'https://madiharasheed.com,https://www.madiharasheed.com';
  try {
    const origins = originList.split(',').map(origin => new URL(origin.trim()));
    const validOrigin = url => {
      if (url.href !== `${url.origin}/`) return false;
      if (url.protocol === 'https:') return true;
      return url.protocol === 'http:' && process.env.VERCEL_ENV !== 'production' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    };
    if (origins.some(url => !validOrigin(url))) return null;

    return { host, port: Number(port), user, password, sender, origins };
  } catch {
    return null;
  }
}

const config = loadConfig();
const mailer = config && nodemailer.createTransport({
  host: config.host,
  port: config.port,
  secure: config.port === 465,
  requireTLS: config.port === 587,
  auth: { user: config.user, pass: config.password },
  tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  dnsTimeout: 5000,
  connectionTimeout: 10000,
  greetingTimeout: 5000,
  socketTimeout: 12000,
  disableFileAccess: true,
  disableUrlAccess: true
});

// Cache the credential check briefly and share it between simultaneous page loads.
let smtpReady = false;
let smtpCheckExpires = 0;
let smtpCheck;

function rememberSmtpStatus(ready) {
  smtpReady = ready;
  smtpCheckExpires = Date.now() + (ready ? 120000 : 15000);
  return ready;
}

async function checkSmtp() {
  if (Date.now() < smtpCheckExpires) return smtpReady;
  if (!smtpCheck) {
    smtpCheck = mailer.verify().then(
      ready => rememberSmtpStatus(ready === true),
      error => {
        console.error('Course registration SMTP readiness failed.', {
          code: error.code,
          command: error.command,
          responseCode: error.responseCode
        });
        return rememberSmtpStatus(false);
      }
    ).finally(() => { smtpCheck = undefined; });
  }
  return smtpCheck;
}

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

function fail(res, status, error) {
  return json(res, status, { success: false, error });
}

async function readPayload(req) {
  const type = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return { status: 415, error: 'Invalid submission format.' };
  if (Number(req.headers['content-length']) > MAX_BODY_BYTES) {
    return { status: 413, error: 'Your registration is too long. Please shorten your responses and try again.' };
  }

  try {
    // Vercel may supply a parsed body; local Node requests use the stream.
    if (req.body !== undefined && req.body !== null) {
      const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') :
        typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return { status: 413, error: 'Registration is too long.' };
      return { payload: JSON.parse(raw) };
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += bytes.length;
      if (size <= MAX_BODY_BYTES) chunks.push(bytes);
    }
    if (size > MAX_BODY_BYTES) {
      return { status: 413, error: 'Your registration is too long. Please shorten your responses and try again.' };
    }
    return { payload: JSON.parse(Buffer.concat(chunks).toString('utf8')) };
  } catch {
    return { status: 400, error: 'Invalid form submission. Please refresh the page and try again.' };
  }
}

async function verifyClient(req) {
  const result = await checkBotId({
    developmentOptions: { isDevelopment: false },
    advancedOptions: { checkLevel: 'basic', headers: req.headers }
  });
  return result.isHuman === true && result.isBot === false && result.isVerifiedBot !== true && result.bypassed !== true;
}

module.exports = async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return fail(res, 405, 'Method not allowed.');
  }

  if (!config) {
    return req.method === 'GET' ? json(res, 200, { ready: false }) : fail(res, 503, UNAVAILABLE);
  }

  const origin = config.origins.find(url => url.host === req.headers.host?.toLowerCase());
  if (!origin || ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site']) ||
      (req.method === 'POST' && req.headers.origin !== origin.origin)) {
    return fail(res, 403, 'Invalid request origin.');
  }

  if (req.method === 'GET') {
    if (!await checkSmtp()) return json(res, 503, { ready: false });
    return json(res, 200, { ready: true });
  }

  const body = await readPayload(req);
  if (body.error) return fail(res, body.status, body.error);

  const inquiry = validateCourse(body.payload);
  if (inquiry.error) return fail(res, 400, inquiry.error);

  try {
    if (!await verifyClient(req)) return fail(res, 403, VERIFY_FAILED);
  } catch {
    console.error('Course registration security verification service failed.');
    return fail(res, 503, UNAVAILABLE);
  }

  try {
    const result = await mailer.sendMail(courseEmail(inquiry.values, config.sender));
    if (!result.accepted.some(address => address.toLowerCase() === RECIPIENT)) {
      throw new Error('Recipient not accepted');
    }
    rememberSmtpStatus(true);
    return json(res, 200, { success: true });
  } catch (error) {
    rememberSmtpStatus(false);
    console.error('Course registration SMTP send failed.', {
      code: error.code,
      command: error.command,
      responseCode: error.responseCode
    });
    return fail(res, 502, SEND_FAILED);
  }
};
