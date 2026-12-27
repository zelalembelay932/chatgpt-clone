import { registerService, loginService, getCurrentUserService } from '../service/auth.service.js';
import { googleAuthService } from '../service/google-auth.service.js';

export const registerController = async (req, res, next) => {
  try {
    const result = await registerService(req.body);
    res.status(201).json({ success: true, message: 'User registered successfully', ...result });
  } catch (error) {
    next(error);
  }
};

export const loginController = async (req, res, next) => {
  try {
    const result = await loginService(req.body);
    res.status(200).json({ success: true, message: 'Login successful', ...result });
  } catch (error) {
    next(error);
  }
};

export const googleAuthController = async (req, res, next) => {
  try {
    const result = await googleAuthService(req.body.credential);
    res.status(200).json({ success: true, message: 'Google sign-in successful', ...result });
  } catch (error) {
    next(error);
  }
};

export const meController = async (req, res, next) => {
  try {
    const user = await getCurrentUserService(req.user.id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};
