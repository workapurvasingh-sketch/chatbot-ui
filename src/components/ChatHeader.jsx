import React from 'react';

const ChatHeader = ({ onLogout }) => {
  return (
    <div className="chat-header bg-gradient-to-r from-blue-600 to-purple-600 text-white p-5 text-center relative">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          onClick={onLogout}
          className="logout-btn bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full text-xs flex items-center gap-1 transition"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </div>
      <div className="absolute top-4 left-4 flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs">
        <div className="status-dot w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span>Online</span>
      </div>
      <h1 className="text-2xl font-bold">💳 PayPoint Assistant</h1>
      <p className="text-sm opacity-90">Your AI-Powered Financial Guide</p>
    </div>
  );
};

export default ChatHeader;
