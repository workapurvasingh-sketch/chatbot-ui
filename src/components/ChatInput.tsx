import React, { useEffect, useRef } from 'react';
import { QuickAction } from '../types';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  isLoading: boolean;
  quickActions: QuickAction[];
  onQuickActionClick: (action: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const ChatInput: React.FC<ChatInputProps> = ({ value, onChange, onSend, onKeyPress, isLoading, quickActions, onQuickActionClick, inputRef }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isLoading && value.trim()) {
      onSend();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      // Reset height to auto to get the correct scrollHeight
      textarea.style.height = 'auto';

      // Calculate the height based on content
      const scrollHeight = textarea.scrollHeight;
      const lineHeight = parseInt(getComputedStyle(textarea).lineHeight);
      const maxLines = 6;
      const maxHeight = lineHeight * maxLines;

      // Set height to scrollHeight but cap at maxHeight
      const newHeight = Math.min(scrollHeight, maxHeight);
      textarea.style.height = `${newHeight}px`;

      // Add overflow if content exceeds max height
      textarea.style.overflowY = scrollHeight > maxHeight ? 'auto' : 'hidden';
    }
  }, [value]);

  return (
    <div>
      {quickActions && quickActions.length > 0 && (
        <div className="mb-4 md:mb-6">
          <div className="mb-2 md:mb-3">
            <h4 className="text-sm font-medium text-gray-700">💡 Suggested Questions</h4>
          </div>
          <div className="flex flex-wrap gap-2 md:gap-3">
            {quickActions.slice(0, 6).map((action, index) => (
              <button
                key={index}
                onClick={() => onQuickActionClick(action.action)}
                className="bg-white/80 hover:bg-gray-50 border border-gray-300/50 text-gray-700 hover:text-gray-800 text-xs px-3 py-2 md:px-4 md:py-2 rounded-full transition-all duration-200 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10"
              >
                {action.title.length > 30 ? `${action.title.substring(0, 30)}...` : action.title}
              </button>
            ))}
          </div>
        </div>
      )}
      <form className="flex gap-3" onSubmit={handleSubmit}>
        <div className="flex-1 relative">
          <textarea
            ref={(el) => {
              textareaRef.current = el;
              if (inputRef) inputRef.current = el;
            }}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyPress}
            placeholder="Ask something..."
            className="w-full bg-white/80 border border-gray-300/50 rounded-xl px-4 py-3 md:px-6 md:py-4 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200 shadow-sm text-sm md:text-base resize-none min-h-[48px] max-h-[144px] overflow-hidden"
            disabled={isLoading}
            rows={1}
          />
        </div>
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="max-h-14 bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 text-white p-3 md:p-4 rounded-xl transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 shadow-lg hover:shadow-sky-500/25 transform hover:scale-105 flex-shrink-0"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          )}
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
