import express from 'express';
import { authenticateUser } from '../../middleware/authentication.js';
import {
  registerController,
  loginController,
  googleAuthController,
  meController,
} from './controller/auth.controller.js';
import { registerValidation, loginValidation, googleValidation } from './validations/auth.validation.js';

const authRouter = express.Router();

authRouter.post('/register', registerValidation, registerController);
authRouter.post('/login', loginValidation, loginController);
authRouter.post('/google', googleValidation, googleAuthController);
authRouter.get('/me', authenticateUser, meController);

export default authRouter;
