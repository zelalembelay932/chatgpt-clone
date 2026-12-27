import test from 'node:test';
import assert from 'node:assert/strict';

process.env.GEMINI_API_KEY = 'test-api-key';

test('conversation creation rejects an empty first message before database access', async () => {
  const { createConversationService } = await import('../src/api/chat/service/chat.service.js');

  await assert.rejects(
    createConversationService(1, { title: 'New conversation' }),
    error => error.status === 400 && error.message === 'Question is required',
  );
  await assert.rejects(
    createConversationService(1, { question: '   ' }),
    error => error.status === 400 && error.message === 'Question is required',
  );
});
