import { body, validationResult } from 'express-validator';

export const validate = validations => [
  ...validations,
  (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      const error = new Error(result.array()[0].msg);
      error.status = 400;
      throw error;
    }
    next();
  },
];

export const registerValidation = validate([
  body('firstName').trim().isLength({ min: 1, max: 100 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1, max: 100 }).withMessage('Last name is required'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email address'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters'),
]);

export const loginValidation = validate([
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email address'),
  body('password').isLength({ min: 1, max: 128 }).withMessage('Password is required'),
]);

export const googleValidation = validate([
  body('credential').isString().isLength({ min: 20 }).withMessage('Google credential is required'),
]);
