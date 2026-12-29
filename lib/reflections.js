const { createHash, createHmac, randomBytes, randomUUID } = require('node:crypto');
const { MongoClient } = require('mongodb');
const nodemailer = require('nodemailer');
const { isEmail } = require('./speaking-inquiry');

const TEAM_EMAIL = 'team@madiharasheed.com'; // Authorized SMTP mailbox, not the newsletter recipient.
const NEWSLETTER_EMAIL = 'miss.madiharasheed@gmail.com';
const TEN_MINUTES = 10 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const CONSENT_VERSION = 'reflections-v1';
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

class ReflectionsError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function smtpConfig(env) {
  const dedicated = Boolean(env.REFLECTIONS_SMTP_PASSWORD);
  const prefix = dedicated ? 'REFLECTIONS_SMTP_' : 'SPEAKING_SMTP_';
  const host = env[`${prefix}HOST`]?.trim() || 'smtp.hostinger.com';
  const port = Number(env[`${prefix}PORT`] || 465);
  const user = env[`${prefix}USER`]?.trim() || TEAM_EMAIL;
  const password = env[`${prefix}PASSWORD`];
  const sender = env[`${prefix}FROM`]?.trim() || TEAM_EMAIL;
  if (!password || ![465, 587].includes(port) || !isEmail(sender)) return null;
  return { host, port, user, password, sender };
}

function loadConfig(env = process.env) {
  const uri = env.REFLECTIONS_MONGODB_URI?.trim();
  const database = env.REFLECTIONS_MONGODB_DB?.trim() || 'madiha_reflections';
  const secret = env.REFLECTIONS_DATA_SECRET;
  if (!uri || !/^mongodb(?:\+srv)?:\/\//.test(uri) || !/^[a-z0-9_-]{1,38}$/i.test(database) ||
      !/^[a-f0-9]{64}$/i.test(secret || '')) return null;

  const localTest = env.NODE_ENV === 'test' && /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\//.test(uri);
  const originList = env.REFLECTIONS_ALLOWED_ORIGINS || 'https://www.madiharasheed.com,https://madiharasheed.com,https://madiharasheed-six.vercel.app';
  try {
    const origins = originList.split(',').map(value => new URL(value.trim()));
    if (origins.some(origin => origin.href !== `${origin.origin}/` ||
        (origin.protocol !== 'https:' && !(localTest && origin.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(origin.hostname))))) return null;
    const siteOrigin = new URL(env.REFLECTIONS_SITE_ORIGIN || 'https://www.madiharasheed.com').origin;
    if (!origins.some(origin => origin.origin === siteOrigin)) return null;
    return { uri, database, secret: Buffer.from(secret, 'hex'), origins, siteOrigin, localTest, smtp: smtpConfig(env) };
  } catch {
    return null;
  }
}

function normalizeEmail(value) {
  if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value)) return null;
  const email = value.trim().toLowerCase();
  return isEmail(email) ? email : null;
}

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

function privateKey(secret, purpose, value) {
  return createHmac('sha256', secret).update(`${purpose}\0${value}`).digest('hex');
}

function createService(config) {
  const mongo = new MongoClient(config.uri, {
    tls: !config.localTest,
    maxPoolSize: 5,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 6000,
    connectTimeoutMS: 6000,
    writeConcern: { w: 'majority' }
  });
  const db = mongo.db(config.database);
  const subscribers = db.collection('subscribers');
  const rateLimits = db.collection('subscription_rate_limits');
  const mailer = config.smtp && nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    requireTLS: config.smtp.port === 587,
    auth: { user: config.smtp.user, pass: config.smtp.password },
    tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    dnsTimeout: 5000,
    connectionTimeout: 10000,
    greetingTimeout: 5000,
    socketTimeout: 12000,
    disableFileAccess: true,
    disableUrlAccess: true
  });

  let initialized;
  let readiness;
  let readyUntil = 0;
  let ready = false;

  async function initialize() {
    if (!initialized) {
      initialized = (async () => {
        await mongo.connect();
        await Promise.all([
          subscribers.createIndexes([
            { key: { confirmationHash: 1 }, name: 'confirmation_token', unique: true, sparse: true },
            { key: { unsubscribeHash: 1 }, name: 'unsubscribe_token', unique: true, sparse: true },
            { key: { pendingDeleteAt: 1 }, name: 'pending_expiration', expireAfterSeconds: 0 }
          ]),
          rateLimits.createIndex({ expiresAt: 1 }, { name: 'rate_expiration', expireAfterSeconds: 0 })
        ]);
      })().catch(error => { initialized = undefined; throw error; });
    }
    return initialized;
  }

  async function isReady() {
    if (!mailer) return false;
    if (Date.now() < readyUntil) return ready;
    if (!readiness) {
      readiness = (async () => {
        const [databaseCheck, smtpCheck] = await Promise.allSettled([
          (async () => {
            await initialize();
            await db.command({ ping: 1 });
          })(),
          mailer.verify()
        ]);
        if (databaseCheck.status === 'rejected') {
          console.error('Reflections database readiness failed.', {
            name: databaseCheck.reason.name,
            code: databaseCheck.reason.code,
            causeCode: databaseCheck.reason.cause?.code
          });
        }
        if (smtpCheck.status === 'rejected') {
          console.error('Reflections SMTP readiness failed.', {
            code: smtpCheck.reason.code,
            command: smtpCheck.reason.command,
            responseCode: smtpCheck.reason.responseCode
          });
        }
        ready = databaseCheck.status === 'fulfilled' && smtpCheck.status === 'fulfilled';
        readyUntil = Date.now() + (ready ? 90000 : 15000);
        return ready;
      })().finally(() => { readiness = undefined; });
    }
    return readiness;
  }

  async function limitRequests(ip) {
    const start = Math.floor(Date.now() / TEN_MINUTES) * TEN_MINUTES;
    const key = `${privateKey(config.secret, 'rate', ip)}:${start}`;
    const filter = { _id: key };
    const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(start + 2 * TEN_MINUTES) } };
    let record;
    try {
      record = await rateLimits.findOneAndUpdate(filter, update, { upsert: true, returnDocument: 'after' });
    } catch (error) {
      if (error.code !== 11000) throw error;
      record = await rateLimits.findOneAndUpdate(filter, update, { returnDocument: 'after' });
    }
    if (record.count > 5) throw new ReflectionsError(429, 'Too many subscription requests. Please try again in a few minutes.');
  }

  async function send(to, subject, text, messageId) {
    if (!mailer) throw new ReflectionsError(503, 'Email delivery is temporarily unavailable. Please try again later.');
    const info = await mailer.sendMail({
      from: { name: 'Madiha Rasheed | Reflections', address: config.smtp.sender },
      to, subject, text, messageId
    });
    if (!info.accepted.some(address => address.toLowerCase() === to.toLowerCase())) throw new Error('SMTP recipient was not accepted');
  }

  function manageLink(action, token) {
    return `${config.siteOrigin}/newsletter/manage/#${action}=${token}`;
  }

  async function subscribe(email, ip) {
    if (!mailer) throw new ReflectionsError(503, 'Newsletter subscriptions are temporarily unavailable. Please try again later.');
    await initialize();
    await limitRequests(ip);
    const now = new Date();
    const key = privateKey(config.secret, 'email', email);
    const confirmationToken = randomBytes(32).toString('base64url');
    const unsubscribeToken = randomBytes(32).toString('base64url');
    const confirmationHash = tokenHash(confirmationToken);

    try {
      await subscribers.findOneAndUpdate({
        _id: key,
        status: { $ne: 'active' },
        $or: [{ status: { $ne: 'pending' } }, { lastRequestedAt: { $lte: new Date(now.getTime() - TEN_MINUTES) } }]
      }, {
        $set: {
          email, status: 'pending', consentAt: now, consentVersion: CONSENT_VERSION,
          lastRequestedAt: now, confirmationHash, confirmationExpiresAt: new Date(now.getTime() + DAY),
          unsubscribeHash: tokenHash(unsubscribeToken), pendingDeleteAt: new Date(now.getTime() + 2 * DAY)
        },
        $setOnInsert: { createdAt: now },
        $unset: { confirmedAt: '', unsubscribedAt: '', notificationStatus: '', notificationId: '', notifiedAt: '', notificationClaim: '', notificationLeaseUntil: '' }
      }, { upsert: true, returnDocument: 'after' });
    } catch (error) {
      // An active subscriber or a pending request within the resend window already has this unique key.
      if (error.code === 11000) return;
      throw error;
    }

    const confirmationText = [
      'You requested a subscription to Reflections, Madiha Rasheed’s weekly letter.',
      '', 'Confirm your email address within 24 hours:', manageLink('confirm', confirmationToken),
      '', 'If you did not request this, ignore this email or cancel the request below.',
      '', 'To unsubscribe from Reflections at any time, use this private link:', manageLink('unsubscribe', unsubscribeToken),
      '', 'Madiha Rasheed'
    ].join('\n');

    try {
      await send(email, 'Confirm your Reflections subscription', confirmationText);
    } catch {
      // Release the failed request so the visitor can retry without creating a second record.
      await subscribers.updateOne({ _id: key, status: 'pending', confirmationHash }, {
        $set: { lastRequestedAt: new Date(0) },
        $unset: { confirmationHash: '', confirmationExpiresAt: '', unsubscribeHash: '' }
      });
      console.error('Reflections confirmation email was not accepted.');
      throw new ReflectionsError(502, 'We could not send your confirmation email. Please try again.');
    }
  }

  async function notifyOwner(subscriber) {
    if (subscriber.notificationStatus === 'sent') return;
    const now = new Date();
    const claim = randomUUID();
    const claimed = await subscribers.findOneAndUpdate({
      _id: subscriber._id,
      status: 'active',
      $or: [{ notificationStatus: 'pending' }, { notificationStatus: 'sending', notificationLeaseUntil: { $lte: now } }]
    }, {
      $set: { notificationStatus: 'sending', notificationClaim: claim, notificationLeaseUntil: new Date(now.getTime() + 120000) }
    }, { returnDocument: 'after' });

    if (!claimed) {
      const current = await subscribers.findOne({ _id: subscriber._id }, { projection: { status: 1, notificationStatus: 1 } });
      if (current?.status === 'active' && current.notificationStatus === 'sent') return;
      if (current?.status !== 'active') throw new ReflectionsError(400, 'This subscription is no longer active. Please request a new subscription.');
      throw new ReflectionsError(503, 'Your email is confirmed. Please retry shortly to finish your subscription.');
    }

    try {
      const text = `A new subscriber confirmed their email for Reflections.\n\nEmail: ${claimed.email}\nConfirmed at: ${claimed.confirmedAt.toISOString()}\nConsent version: ${claimed.consentVersion}`;
      await send(NEWSLETTER_EMAIL, 'New Reflections Newsletter Subscription', text, `<reflections-${claimed.notificationId}@madiharasheed.com>`);
      const recorded = await subscribers.updateOne({ _id: claimed._id, status: 'active', notificationClaim: claim }, {
        $set: { notificationStatus: 'sent', notifiedAt: new Date() },
        $unset: { notificationClaim: '', notificationLeaseUntil: '' }
      });
      if (!recorded.matchedCount) throw new ReflectionsError(400, 'This subscription is no longer active. Please request a new subscription.');
    } catch (error) {
      if (error instanceof ReflectionsError && error.status === 400) throw error;
      await subscribers.updateOne({ _id: claimed._id, notificationClaim: claim }, {
        $set: { notificationStatus: 'pending' },
        $unset: { notificationClaim: '', notificationLeaseUntil: '' }
      });
      console.error('Reflections owner notification is pending.');
      throw new ReflectionsError(502, 'Your email is confirmed, but we could not finish processing your subscription. Please retry this confirmation link.');
    }
  }

  async function confirm(token) {
    if (!mailer) throw new ReflectionsError(503, 'Confirmation is temporarily unavailable. Please try this link again later.');
    await initialize();
    const hash = tokenHash(token);
    const now = new Date();
    let subscriber = await subscribers.findOneAndUpdate({
      confirmationHash: hash, status: 'pending', confirmationExpiresAt: { $gt: now }
    }, {
      $set: { status: 'active', confirmedAt: now, notificationStatus: 'pending', notificationId: randomUUID() },
      $unset: { pendingDeleteAt: '', confirmationExpiresAt: '' }
    }, { returnDocument: 'after' });

    if (!subscriber) subscriber = await subscribers.findOne({ confirmationHash: hash, status: 'active' });
    if (!subscriber) throw new ReflectionsError(400, 'This confirmation link is invalid or expired. Please request a new subscription.');
    await notifyOwner(subscriber);
  }

  async function unsubscribe(token) {
    await initialize();
    const hash = tokenHash(token);
    const result = await subscribers.updateOne({ unsubscribeHash: hash, status: { $in: ['pending', 'active'] } }, {
      $set: { status: 'unsubscribed', unsubscribedAt: new Date() },
      $unset: { email: '', confirmationHash: '', confirmationExpiresAt: '', pendingDeleteAt: '', notificationClaim: '', notificationLeaseUntil: '', notificationStatus: '', notificationId: '', notifiedAt: '' }
    });
    if (!result.matchedCount && !await subscribers.findOne({ unsubscribeHash: hash, status: 'unsubscribed' }, { projection: { _id: 1 } })) {
      throw new ReflectionsError(400, `This unsubscribe link is invalid. Please email ${NEWSLETTER_EMAIL} for help.`);
    }
  }

  return { isReady, subscribe, confirm, unsubscribe };
}

module.exports = { ReflectionsError, TOKEN_PATTERN, loadConfig, createService, normalizeEmail };
