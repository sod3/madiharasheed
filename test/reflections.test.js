const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig, normalizeEmail, TOKEN_PATTERN } = require('../lib/reflections');

test('Reflections normalizes email addresses and rejects malformed or injected addresses', () => {
  assert.equal(normalizeEmail(' Visitor+Reflections@Example.org '), 'visitor+reflections@example.org');
  for (const value of ['invalid', 'test@example', 'test@example.org\r\nBcc: injected@example.org', '', null, {}]) {
    assert.equal(normalizeEmail(value), null);
  }
});

test('Reflections requires independent database configuration and a stable private key', () => {
  assert.equal(loadConfig({ MONGODB_URI: 'mongodb+srv://old.example.org/', MONGODB_DB: 'old' }), null);
  assert.equal(loadConfig({ REFLECTIONS_MONGODB_URI: 'mongodb+srv://example.org/', REFLECTIONS_DATA_SECRET: 'short' }), null);
  const config = loadConfig({
    REFLECTIONS_MONGODB_URI: 'mongodb+srv://example.org/',
    REFLECTIONS_DATA_SECRET: 'ab'.repeat(32)
  });
  assert.equal(config.database, 'madiha_reflections');
  assert.equal(config.smtp, null);
  assert.equal(config.siteOrigin, 'https://www.madiharasheed.com');
  assert.equal(config.localTest, false);
});

test('Reflections only accepts full-length URL-safe management tokens', () => {
  assert.ok(TOKEN_PATTERN.test('a'.repeat(43)));
  for (const value of ['a'.repeat(42), 'a'.repeat(44), 'a'.repeat(42) + '/', '']) assert.ok(!TOKEN_PATTERN.test(value));
});
