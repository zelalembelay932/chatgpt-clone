import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';

process.env.JWT_SECRET = 'test-secret-value';

test('email normalization is lowercase and trimmed', async () => {
  const { normalizeEmail } = await import('../src/api/auth/service/auth.service.js');
  assert.equal(normalizeEmail('  User@Example.COM  '), 'user@example.com');
});

test('bcrypt password verification rejects the wrong password', async () => {
  const hash = await bcrypt.hash('SecurePassword123', 12);
  assert.equal(await bcrypt.compare('WrongPassword123', hash), false);
  assert.equal(await bcrypt.compare('SecurePassword123', hash), true);
});
