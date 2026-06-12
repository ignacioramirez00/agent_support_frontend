import React, { useState } from 'react';
import LoginPage from './components/LoginPage';
import ChatPage from './components/ChatPage';

type Page = 'login' | 'chat';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>('login');

  return (
    <>
      {page === 'login' ? (
        <LoginPage onSuccess={() => setPage('chat')} />
      ) : (
        <ChatPage onLogout={() => setPage('login')} />
      )}
    </>
  );
};

export default App;
