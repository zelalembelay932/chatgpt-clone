import style from './Sidebar.module.css';
import { MessageSquare, PanelLeftClose, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({
  conversations = [],
  selectedConversationId,
  onCreateConversation,
  onSelectConversation,
  onLogout,
}) => {
  const { user } = useAuth();
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();

  return (
    <aside className={style.sidebar}>
      <div className={style.header}>
        <div className={style.logo}>
          <div className={style.iconBtn}><PanelLeftClose size={20} /></div>
          <span>Chat Clone</span>
        </div>
      </div>
      <button className={style.item} type="button" onClick={onCreateConversation}>
        <MessageSquare size={18} />
        <span>New Chat</span>
      </button>
      <nav className={style.nav} aria-label="Your conversations">
        {conversations.map(conversation => (
          <button
            type="button"
            key={conversation.id}
            className={`${style.item} ${selectedConversationId === conversation.id ? style.active : ''}`}
            onClick={() => onSelectConversation(conversation.id)}
          >
            <MessageSquare size={16} />
            <span>{conversation.title}</span>
          </button>
        ))}
      </nav>
      <div className={style.footer}>
        <div className={style.user}>
          <div className={style.avatar}>{initials || 'U'}</div>
          <div className={style.userInfo}>
            <span className={style.userName}>{user?.firstName} {user?.lastName}</span>
            <span className={style.userPlan}>{user?.email}</span>
          </div>
          <button className={style.iconBtn} type="button" onClick={onLogout} aria-label="Log out">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
