import React from 'react';
import { marked } from 'marked';

const WelcomeScreen = ({ quickActions, onQuickActionClick }) => (
  <div className="flex-1 flex items-center justify-center">
    <div className="welcome-message text-center text-gray-500 py-8">
      <h3 className="text-2xl font-semibold text-gray-800 mb-2">Welcome! 👋</h3>
      <p className="max-w-xl mx-auto mb-6">How can I assist you with your finances today?</p>
      <div className="quick-actions grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
        {quickActions.map((action, index) => (
          <button
            key={index}
            className="quick-action bg-white border border-gray-200 p-4 rounded-lg text-left hover:border-blue-500 hover:shadow-md cursor-pointer transition-all duration-200"
            onClick={() => onQuickActionClick(action.action)}
          >
            <h4 className="font-semibold text-gray-800">{action.title}</h4>
            <p className="text-sm text-gray-600">{action.subtitle}</p>
          </button>
        ))}
      </div>
    </div>
  </div>
);

const MessageBubble = ({ message, onSuggestionClick }) => {
  const isUser = message.sender === 'user';

  return (
    <div
      className={`message flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
    >
      <div
        className={`message-content flex gap-3 max-w-[85%] sm:max-w-lg ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      >
        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-sm ${isUser ? 'bg-blue-600' : 'bg-green-600'}`}>
          {isUser ? '👤' : '🤖'}
        </div>
        <div
          className={`message-bubble p-3 sm:p-4 rounded-2xl shadow-sm ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-none max-w-xs'
              : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none max-w-xs sm:max-w-lg xl:max-w-xl'
          }`}
        >
          {isUser ? (
            <p className="text-sm">{message.text}</p>
          ) : (
            <div className="markdown-content prose prose-sm max-w-none">
              {message.text.startsWith('<') ? (
                <div dangerouslySetInnerHTML={{ __html: message.text }} />
              ) : (
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
              )}

              {/* Display suggestions if they exist */}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="suggested-questions mt-4 pt-3 border-t border-gray-100">
                  <h4 className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">Suggested follow-ups:</h4>
                  <div className="flex flex-wrap gap-2">
                    {message.suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        className="suggestion-btn bg-gray-50 text-blue-600 text-sm px-4 py-2 rounded-full border border-blue-500 hover:bg-blue-500 hover:text-white transition-all duration-200 shadow-sm hover:shadow-md"
                        onClick={() => onSuggestionClick(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <p className={`text-xs mt-2 ${
            isUser
              ? 'text-blue-100 opacity-75'
              : 'text-gray-500 opacity-70'
          }`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>
    </div>
  );
};

const LoadingBubble = () => {
  return (
    <div className="message flex w-full justify-start animate-fade-in">
      <div className="message-content flex gap-3 max-w-[85%] sm:max-w-lg flex-row">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-sm bg-green-600">🤖</div>
        <div className="message-bubble p-3 sm:p-4 rounded-2xl shadow-sm bg-white text-gray-800 border border-gray-200 rounded-bl-none max-w-xs sm:max-w-lg xl:max-w-xl">
          <p className="text-sm text-gray-500 italic whitespace-pre-wrap">
            Collecting information from different sources...
            <span className="loading-dots after:content-[''] after:animation-dots after:inline-block ml-1"></span>
          </p>
        </div>
      </div>
    </div>
  );
};

const ChatMessages = ({
  currentMessages,
  isLoading,
  onSuggestionClick,
  messagesEndRef
}) => {
  return (
    <div className="space-y-6">
      {currentMessages.length === 0 && (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Start a conversation</h3>
            <p className="text-gray-600">Ask something...</p>
          </div>
        </div>
      )}
      {currentMessages.map(message => (
        <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-2xl px-6 py-4 rounded-2xl shadow-lg backdrop-blur-sm ${message.sender === 'user' ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white' : 'bg-white/80 border border-gray-200/50 text-gray-800'}`}>
            {message.sender === 'user' ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
            ) : message.isThinking ? (
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-sm text-gray-600">Thinking...</span>
              </div>
            ) : (
              <div className="prose prose-sm max-w-none text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: marked.parse(message.text) }} />
            )}
            {message.suggestions && message.suggestions.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-300/50">
                <div className="mb-3">
                  <h4 className="text-xs font-medium text-gray-600 mb-2">💡 Suggested follow-ups</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {message.suggestions.map((suggestion, index) => (
                    <button key={index} onClick={() => onSuggestionClick(suggestion)} className="bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 hover:text-blue-800 text-xs px-3 py-1.5 rounded-full transition-all duration-200 hover:border-blue-300 hover:shadow-sm">
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className={`text-xs mt-3 ${message.sender === 'user' ? 'text-blue-200' : 'text-gray-500'}`}>
              {message.timestamp.toLocaleTimeString()}
            </p>
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
