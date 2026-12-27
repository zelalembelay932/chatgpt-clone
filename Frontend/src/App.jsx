import { useEffect, useRef, useState } from 'react';
import './App.css';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import Sidebar from './components/Sidebar/Sidebar';
import ChatInput from './components/ChatInput/ChatInput';
import { api } from './services/api';
import { useAuth } from './contexts/AuthContext';

function App() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const lastMessageRef = useRef(null);
  const { logout } = useAuth();

  const fetchConversations = async () => {
    const { data } = await api.get('/api/chat/conversations');
    const list = data.data || [];
    setConversations(list);
  };

  const selectConversation = async conversationId => {
    setSelectedConversationId(conversationId);
    const { data } = await api.get(`/api/chat/conversations/${conversationId}/messages`);
    setMessages(data.data.messages || []);
  };

  const startNewChat = () => {
    setSelectedConversationId(null);
    setMessages([]);
  };

  const handleSubmit = async question => {
    const normalized = question.trim();
    if (!normalized) return;

    let conversationId = selectedConversationId;
    if (!conversationId) {
      try {
        setIsLoading(true);
        const { data } = await api.post('/api/chat/conversations', { title: normalized.slice(0, 80), question: normalized });
        conversationId = data.data.conversation.id;
        setSelectedConversationId(conversationId);
        setMessages([
          data.data.userMessage,
          data.data.assistantMessage,
        ]);
        await fetchConversations();
        return;
      } finally {
        setIsLoading(false);
      }
    }

    setMessages(previous => [...previous, { id: `pending-${Date.now()}`, role: 'user', content: normalized }]);
    try {
      setIsLoading(true);
      const { data } = await api.post(`/api/chat/conversations/${conversationId}/messages`, { question: normalized });
      setMessages(previous => [
        ...previous.filter(message => !String(message.id).startsWith('pending-')),
        data.data.userMessage,
        data.data.assistantMessage,
      ]);
      await fetchConversations();
    } catch (error) {
      setMessages(previous => previous.filter(message => !String(message.id).startsWith('pending-')));
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // The API response updates state asynchronously after the initial mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchConversations().catch(() => {});
  }, []);

  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleLogout = () => {
    setConversations([]);
    setSelectedConversationId(null);
    setMessages([]);
    logout();
  };

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        selectedConversationId={selectedConversationId}
        onCreateConversation={startNewChat}
        onSelectConversation={selectConversation}
        onLogout={handleLogout}
      />
      <main className="chat">
        <ChatHeader />
        <MessageList
          lastMessageRef={lastMessageRef}
          isLoading={isLoading}
          conversations={messages}
        />
        <ChatInput isLoading={isLoading} handleSubmit={handleSubmit} />
      </main>
    </div>
  );
}

export default App;
