import {
  createConversationService,
  getConversationsService,
  getMessagesService,
  addMessageService,
} from '../service/chat.service.js';

export const createConversationController = async (req, res, next) => {
  try {
    const result = await createConversationService(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'Conversation created successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getConversationsController = async (req, res, next) => {
  try {
    const result = await getConversationsService(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Conversations fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getMessagesController = async (req, res, next) => {
  try {
    const result = await getMessagesService(req.user.id, req.params.conversationId);
    res.status(200).json({
      success: true,
      message: 'Messages fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const addMessageController = async (req, res, next) => {
  try {
    const result = await addMessageService(
      req.user.id,
      req.params.conversationId,
      req.body.question,
    );
    res.status(201).json({
      success: true,
      message: 'Message posted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
