import { ChevronDown } from 'lucide-react';
import styles from './ChatHeader.module.css';
import { useAuth } from '../../contexts/AuthContext';

const ChatHeader = () => {
  const { user } = useAuth();
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <span>ChatGPT</span>
        <ChevronDown size={16} />
      </div>
      <div className={styles.right}>
        <div className={styles.avatar}>{initials || 'U'}</div>
      </div>
    </header>
  );
}

export default ChatHeader
