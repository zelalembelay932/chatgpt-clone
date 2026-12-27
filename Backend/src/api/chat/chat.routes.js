import express from 'express';
import { authenticateUser } from '../../middleware/authentication.js';
import {
  createConversationController,
  getConversationsController,
  getMessagesController,
  addMessageController,
} from './controller/chat.controller.js';

const chatRouter = express.Router();

chatRouter.use(authenticateUser);
chatRouter.post('/conversations', createConversationController);
chatRouter.get('/conversations', getConversationsController);
chatRouter.get('/conversations/:conversationId/messages', getMessagesController);
chatRouter.post('/conversations/:conversationId/messages', addMessageController);

export default chatRouter;
