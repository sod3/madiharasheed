const RECIPIENT = 'team@madiharasheed.com';
const SUBJECT = 'New Speaking Invitation – Madiha Rasheed';

function isEmail(value) {
  const [local, domain, ...extra] = value.split('@');
  return value.length <= 254 && local.length <= 64 && extra.length === 0 &&
    /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i.test(local) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(domain || '');
}

function isPhone(value) {
  return /^\+?[0-9 ().-]{7,20}$/.test(value) && value.replace(/\D/g, '').length >= 7;
}

function isWebsite(value) {
  try {
    const url = new URL(value);
    return /^https?:\/\//i.test(value) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isDuration(value) {
  const minutes = Number(value);
  return /^\d{1,2}$/.test(value) && minutes >= 5 && minutes <= 90 && minutes % 5 === 0;
}

function isBudget(value) {
  const amount = Number(value);
  return /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) &&
    Number.isFinite(amount) && amount >= 0;
}

const formats = ['Keynote speech', 'Panel discussion', 'Workshop', 'Academic teaching', 'Q&A session', 'Other / not sure yet'];
const currencies = ['PKR', 'USD', 'GBP', 'AED', 'Other'];

const fields = [
  { name: 'full-name', label: 'Full name', required: true, max: 150 },
  { name: 'email', label: 'Email address', required: true, max: 254, validate: isEmail },
  { name: 'phone', label: 'Phone number', required: true, max: 21, validate: isPhone },
  { name: 'organisation', label: 'Organisation', max: 200 },
  { name: 'event-website', label: 'Event website or link', max: 2048, validate: isWebsite },
  { name: 'event-name', label: 'Event name', required: true, max: 200 },
  { name: 'event-date', label: 'Proposed event date', required: true, max: 10, validate: isDate },
  { name: 'location', label: 'Event location (or online)', required: true, max: 300 },
  { name: 'audience', label: 'Expected audience size and type', required: true, max: 4000, multiline: true },
  { name: 'topic', label: 'Talk topic or theme', required: true, max: 4000, multiline: true },
  { name: 'format', label: 'Preferred format', required: true, max: 32, validate: value => formats.includes(value) },
  { name: 'speaking-duration', label: 'Speaking duration (minutes)', required: true, max: 2, validate: isDuration },
  { name: 'estimated-budget', label: 'Estimated event budget', max: 64, validate: isBudget },
  { name: 'budget-currency', label: 'Budget currency', required: true, max: 5, validate: value => currencies.includes(value) },
  { name: 'costs-travel', label: 'Travel covered', checkedValue: 'Yes' },
  { name: 'costs-accommodation', label: 'Accommodation covered', checkedValue: 'Yes' },
  { name: 'context', label: 'Additional information', max: 5000, multiline: true },
  { name: 'equipment-wireless-microphone', label: 'Wireless microphone', checkedValue: 'Yes' },
  { name: 'equipment-photography', label: 'Professional photography', checkedValue: 'Yes' },
  { name: 'equipment-videography', label: 'Professional videography', checkedValue: 'Yes' },
  { name: 'equipment-projector', label: 'Projector for slides', checkedValue: 'Yes' },
  { name: 'equipment-clicker', label: 'Wireless slide clicker', checkedValue: 'Yes' },
  { name: 'equipment-podium', label: 'Podium', checkedValue: 'Yes' },
  { name: 'equipment-table-chair', label: 'Table & chair on stage', checkedValue: 'Yes' },
  { name: 'privacy-consent', label: 'Privacy consent', checkedValue: 'on', required: true }
];

const allowedFields = new Set([...fields.map(field => field.name), '_honey']);

function readField(field, input) {
  if (field.checkedValue) {
    if (input === field.checkedValue) return 'Yes';
    return input === undefined && !field.required ? 'No' : null;
  }

  if (input === undefined && !field.required) return '';
  if (typeof input !== 'string' || input.length > field.max) return null;

  const forbidden = field.multiline ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/;
  if (forbidden.test(input)) return null;

  const value = input.trim();
  if (!value) return field.required ? null : '';
  if (field.validate && !field.validate(value)) return null;
  return value;
}

function validateInquiry(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
      Object.keys(payload).some(name => !allowedFields.has(name))) {
    return { error: 'Invalid form submission. Please refresh the page and try again.' };
  }

  if (payload._honey !== undefined && payload._honey !== '') {
    return { error: 'Security verification failed. Please refresh the page and try again.' };
  }

  const values = {};
  for (const field of fields) {
    const value = readField(field, payload[field.name]);
    if (value === null) {
      return { error: field.name === 'privacy-consent'
        ? 'Please confirm your consent before submitting the inquiry.'
        : `Please check the ${field.label.toLowerCase()} field and try again.` };
    }
    values[field.name] = value;
  }

  return { values };
}

function inquiryEmail(values, sender) {
  const details = fields.map(field => `${field.label}: ${values[field.name] || 'Not provided'}`);
  return {
    from: { name: 'Madiha Rasheed Speaking Inquiries', address: sender },
    to: RECIPIENT,
    replyTo: values.email,
    subject: SUBJECT,
    text: ['A new speaking invitation has been submitted through the website.', '', ...details].join('\n')
  };
}

module.exports = { RECIPIENT, isEmail, validateInquiry, inquiryEmail };
