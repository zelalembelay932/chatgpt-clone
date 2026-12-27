import { OAuth2Client } from 'google-auth-library';
import db from '../../../../db/db.config.js';
import { generateApplicationToken, toApplicationUser } from './auth.service.js';

const GOOGLE_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);

export const googleAuthService = async credential => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    const error = new Error('Google authentication is not configured');
    error.status = 503;
    throw error;
  }
  if (!credential) {
    const error = new Error('Google credential is required');
    error.status = 400;
    throw error;
  }

  let payload;
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch (error) {
    const authError = new Error('Google authentication could not verify this credential');
    authError.status = 401;
    throw authError;
  }

  if (!payload || !GOOGLE_ISSUERS.has(payload.iss)) {
    const error = new Error('Google credential issuer is invalid');
    error.status = 401;
    throw error;
  }
  if (payload.email_verified !== true) {
    const error = new Error('Google did not verify this email address');
    error.status = 401;
    throw error;
  }

  const googleSub = String(payload.sub || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  if (!googleSub || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error('Google did not provide a valid account or email');
    error.status = 401;
    throw error;
  }

  const [googleRows] = await db.execute(
    'SELECT id, first_name, last_name, email FROM users WHERE google_sub = ? LIMIT 1',
    [googleSub],
  );
  if (googleRows.length) {
    const user = googleRows[0];
    return { user: toApplicationUser(user), token: generateApplicationToken(user) };
  }

  const [emailRows] = await db.execute(
    'SELECT id, first_name, last_name, email, google_sub, password_hash FROM users WHERE email = ? LIMIT 1',
    [email],
  );
  if (emailRows.length) {
    const existing = emailRows[0];
    if (!existing.google_sub) {
      const error = new Error(
        'This email already uses password sign-in. Sign in with your password before linking Google.',
      );
      error.status = 409;
      throw error;
    }
  }

  const firstName = String(payload.given_name || 'Google').trim();
  const lastName = String(payload.family_name || 'User').trim();
  try {
    const [result] = await db.execute(
      'INSERT INTO users (first_name, last_name, email, password_hash, google_sub) VALUES (?, ?, ?, NULL, ?)',
      [firstName, lastName, email, googleSub],
    );
    const user = { id: result.insertId, first_name: firstName, last_name: lastName, email };
    return { user: toApplicationUser(user), token: generateApplicationToken(user) };
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      const duplicateError = new Error('This Google account or email is already registered');
      duplicateError.status = 409;
      throw duplicateError;
    }
    throw error;
  }
};
