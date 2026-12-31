const { RECIPIENT, isEmail } = require('./speaking-inquiry');

const courses = {
  'personal-growth': 'Personal Growth Course',
  'entrepreneurship': 'Entrepreneurship Course (interest list)'
};

const profiles = new Set(['Student', 'Professional', 'Entrepreneur', 'Other']);
const yesNo = new Set(['Yes', 'No']);

const commonAllowedKeys = [
  'course', 'name', 'email', 'phone', 'homeAddress', 'age', 'city',
  'profile', 'qualification', 'organization', 'digitalProfile', 'reference',
  'whyJoin', 'committed', 'consent'
];

const courseExtraKeys = {
  'personal-growth': ['strengths', 'weaknesses'],
  'entrepreneurship': ['hasSmallBusiness', 'businessDetails']
};

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function readText(p, key, max, { required = true, multiline = false } = {}) {
  const x = p[key] ?? '';
  if (typeof x !== 'string' || x.length > max || (/[\r\n]/.test(x) && !multiline)) {
    return { error: 'Please check your registration details.' };
  }
  const trimmed = x.trim();
  if (required && !trimmed) {
    return { error: 'Please check your registration details.' };
  }
  return { value: trimmed };
}

function validateCourse(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p) || !Object.hasOwn(courses, p.course)) {
    return { error: 'Invalid registration.' };
  }
  const allowed = new Set([...commonAllowedKeys, ...courseExtraKeys[p.course]]);
  if (Object.keys(p).some(k => !allowed.has(k))) {
    return { error: 'Invalid registration.' };
  }
  if (p.consent !== 'yes') {
    return { error: 'Select a valid course and accept contact consent.' };
  }

  const v = { courseKey: p.course, course: courses[p.course] };
  const textFields = [
    ['name', 150, {}],
    ['email', 254, {}],
    ['phone', 21, {}],
    ['homeAddress', 300, {}],
    ['age', 3, {}],
    ['city', 100, {}],
    ['qualification', 150, {}],
    ['organization', 200, {}],
    ['digitalProfile', 500, { required: false }],
    ['reference', 200, {}],
    ['whyJoin', 1500, { multiline: true }]
  ];

  for (const [key, max, opts] of textFields) {
    const result = readText(p, key, max, opts);
    if (result.error) return result;
    v[key] = result.value;
  }

  if (!isEmail(v.email) || !/^\+?[0-9 ().-]{7,21}$/.test(v.phone) || v.phone.replace(/\D/g, '').length < 7) {
    return { error: 'Please enter a valid email and phone number.' };
  }

  if (!/^\d{1,3}$/.test(v.age) || Number(v.age) < 10 || Number(v.age) > 120) {
    return { error: 'Please enter a valid age between 10 and 120.' };
  }

  if (!profiles.has(p.profile)) {
    return { error: 'Please select a valid profile.' };
  }
  v.profile = p.profile;

  if (v.digitalProfile && !isHttpUrl(v.digitalProfile)) {
    return { error: 'Please enter a valid LinkedIn or digital profile URL.' };
  }

  if (!yesNo.has(p.committed)) {
    return { error: 'Please indicate whether you are committed to fulfill your commitments.' };
  }
  v.committed = p.committed;

  if (p.course === 'personal-growth') {
    for (const key of ['strengths', 'weaknesses']) {
      const result = readText(p, key, 1000, { multiline: true });
      if (result.error) return result;
      v[key] = result.value;
    }
  } else {
    if (!yesNo.has(p.hasSmallBusiness)) {
      return { error: 'Please indicate whether you already have a small business.' };
    }
    v.hasSmallBusiness = p.hasSmallBusiness;
    if (v.hasSmallBusiness === 'Yes') {
      const result = readText(p, 'businessDetails', 1000, { required: false, multiline: true });
      if (result.error) return result;
      v.businessDetails = result.value;
    } else {
      v.businessDetails = '';
    }
  }

  return { values: v };
}

function courseEmail(v, sender) {
  const lines = [
    `Course: ${v.course}`,
    `Full Name: ${v.name}`,
    `Email Address: ${v.email}`,
    `Phone Number: ${v.phone}`,
    `Home Address: ${v.homeAddress}`,
    `Age: ${v.age}`,
    `City: ${v.city}`,
    `Profile: ${v.profile}`,
    `Latest Qualification: ${v.qualification}`,
    `Organization/Institute: ${v.organization}`,
    `LinkedIn / Digital Profile: ${v.digitalProfile || 'N/A'}`,
    `Any Reference: ${v.reference}`
  ];

  if (v.courseKey === 'personal-growth') {
    lines.push(`Strengths: ${v.strengths}`);
    lines.push(`Weaknesses: ${v.weaknesses}`);
  } else {
    lines.push(`Already has a small business: ${v.hasSmallBusiness}`);
    if (v.hasSmallBusiness === 'Yes') {
      lines.push(`Business details: ${v.businessDetails || 'N/A'}`);
    }
  }

  lines.push(`Why do you want to join this course?: ${v.whyJoin}`);
  lines.push(`Committed to fulfill commitments: ${v.committed}`);
  lines.push('Contact consent: Yes');

  return {
    from: sender,
    to: RECIPIENT,
    replyTo: v.email,
    subject: 'New course registration – ' + v.course,
    text: lines.join('\n')
  };
}

module.exports = { validateCourse, courseEmail };
