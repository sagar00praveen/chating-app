import React from 'react';
import { useAuth } from './contexts/AuthContext';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import Login from './components/Login';

function App() {
  const { currentUser } = useAuth();

  return (
    <div className="app-container">
      {!currentUser ? (
        <Login />
      ) : (
        <>
          <Sidebar />
          <ChatArea />
        </>
      )}
    </div>
  );
}

export default App;
