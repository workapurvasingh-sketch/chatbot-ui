import React from 'react';
import { marked } from 'marked';
import { Message } from '../types';

interface ChatMessagesProps {
  currentMessages: Message[];
  isLoading: boolean;
  onSuggestionClick: (suggestion: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

const ChatMessages: React.FC<ChatMessagesProps> = ({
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
