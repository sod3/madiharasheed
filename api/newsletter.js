const { checkBotId } = require('botid/server');
const { ReflectionsError, TOKEN_PATTERN, loadConfig, createService, normalizeEmail } = require('../lib/reflections');

const UNAVAILABLE = 'The newsletter subscription system is temporarily unavailable. Please try again later.';
const MAX_BODY = 4096;

let config;
let service;
try {
  config = loadConfig();
  if (config) service = createService(config);
  else {
    const missing = ['REFLECTIONS_MONGODB_URI', 'REFLECTIONS_DATA_SECRET'].filter(key => !process.env[key]);
    const smtpPassword = process.env.REFLECTIONS_SMTP_PASSWORD || process.env.SPEAKING_SMTP_PASSWORD;
    if (!smtpPassword) missing.push('REFLECTIONS_SMTP_PASSWORD or SPEAKING_SMTP_PASSWORD');
    console.error('[newsletter:CONFIG_INVALID] Missing required variables:', missing.length ? missing.join(', ') : 'none; check variable format, database name, and allowed origins');
  }
} catch (error) {
  console.error('[newsletter:CONFIG_EXCEPTION]', error?.name || 'Error');
}

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

async function payload(req) {
  if ((req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new ReflectionsError(415, 'Invalid submission format.');
  }
  if (Number(req.headers['content-length']) > MAX_BODY) throw new ReflectionsError(413, 'The request is too large.');

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size <= MAX_BODY) chunks.push(bytes);
  }
  if (size > MAX_BODY) throw new ReflectionsError(413, 'The request is too large.');
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    return data;
  } catch {
    throw new ReflectionsError(400, 'Invalid submission. Please refresh the page and try again.');
  }
}

function requestIp(req) {
  const onVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
  const forwarded = onVercel && (req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for']);
  return typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress || 'unknown';
}

async function verifyBot(req) {
  const result = await checkBotId({ developmentOptions: { isDevelopment: false }, advancedOptions: { checkLevel: 'basic', headers: req.headers } });
  return result.isHuman === true && result.isBot === false && result.isVerifiedBot !== true && result.bypassed !== true;
}

module.exports = async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { error: 'Method not allowed.' });
  }
  if (!service) return req.method === 'GET' ? json(res, 200, { ready: false }) : json(res, 503, { error: UNAVAILABLE });

  const origin = config.origins.find(url => url.host === req.headers.host?.toLowerCase());
  if (!origin || ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site']) ||
      (req.method === 'POST' && req.headers.origin !== origin.origin)) {
    return json(res, 403, { error: 'Invalid request origin.' });
  }

  if (req.method === 'GET') {
    const ready = await service.isReady();
    return json(res, ready ? 200 : 503, { ready });
  }

  try {
    const data = await payload(req);
    if (data.action === 'subscribe') {
      const email = normalizeEmail(data.email);
      if (!email) throw new ReflectionsError(400, 'Please enter a valid email address.');
      if (data.consent !== true) throw new ReflectionsError(400, 'Please agree to receive Reflections by email.');
      if (data.honeypot !== '' || Object.keys(data).some(key => !['action', 'email', 'consent', 'honeypot'].includes(key))) {
        throw new ReflectionsError(400, 'Invalid subscription request.');
      }
      if (!await verifyBot(req)) throw new ReflectionsError(403, 'Security verification was unsuccessful. Please try again.');
      await service.subscribe(email, requestIp(req));
      // Use the same response for duplicates so the endpoint cannot reveal who is subscribed.
      return json(res, 202, { status: 'confirmation_required' });
    }

    if (!['confirm', 'unsubscribe'].includes(data.action) || typeof data.token !== 'string' || !TOKEN_PATTERN.test(data.token) ||
        Object.keys(data).some(key => !['action', 'token'].includes(key))) {
      throw new ReflectionsError(400, 'Invalid newsletter link.');
    }
    if (data.action === 'confirm') {
      await service.confirm(data.token);
      return json(res, 200, { status: 'subscribed' });
    }
    await service.unsubscribe(data.token);
    return json(res, 200, { status: 'unsubscribed' });
  } catch (error) {
    if (error instanceof ReflectionsError) return json(res, error.status, { error: error.message });
    console.error('Reflections operation failed.');
    return json(res, 503, { error: UNAVAILABLE });
  }
};
