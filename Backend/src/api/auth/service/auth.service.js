import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../../../../db/db.config.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

export const normalizeEmail = email => String(email || '').trim().toLowerCase();

export const toApplicationUser = user => ({
  id: user.id,
  firstName: user.first_name,
  lastName: user.last_name,
  email: user.email,
});

export const generateApplicationToken = user => jwt.sign(
  {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
  },
  JWT_SECRET,
  { expiresIn: JWT_EXPIRES_IN },
);

export const registerService = async ({ firstName, lastName, email, password }) => {
  const normalizedEmail = normalizeEmail(email);
  const [existing] = await db.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
  if (existing.length) {
    const error = new Error('A user already exists with this email');
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const [result] = await db.execute(
      'INSERT INTO users (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)',
      [firstName.trim(), lastName.trim(), normalizedEmail, passwordHash],
    );
    const user = {
      id: result.insertId,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: normalizedEmail,
    };
    return { user: toApplicationUser(user), token: generateApplicationToken(user) };
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      const duplicateError = new Error('A user already exists with this email');
      duplicateError.status = 409;
      throw duplicateError;
    }
    throw error;
  }
};

export const loginService = async ({ email, password }) => {
  const normalizedEmail = normalizeEmail(email);
  const [rows] = await db.execute(
    'SELECT id, first_name, last_name, email, password_hash FROM users WHERE email = ? LIMIT 1',
    [normalizedEmail],
  );
  if (!rows.length) {
    const error = new Error('Invalid email or password');
    error.status = 401;
    throw error;
  }

  const user = rows[0];
  if (!user.password_hash) {
    const error = new Error('This account uses Google sign-in. Continue with Google to sign in.');
    error.status = 401;
    throw error;
  }

  const matches = await bcrypt.compare(password, user.password_hash);
  if (!matches) {
    const error = new Error('Invalid email or password');
    error.status = 401;
    throw error;
  }

  return { user: toApplicationUser(user), token: generateApplicationToken(user) };
};

export const getCurrentUserService = async userId => {
  const [rows] = await db.execute(
    'SELECT id, first_name, last_name, email FROM users WHERE id = ? LIMIT 1',
    [userId],
  );
  if (!rows.length) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }
  return toApplicationUser(rows[0]);
};
