// src/App.jsx
import React, { useState, useRef, useEffect } from 'react';
import ChatMessages from './components/ChatMessages';
import ChatInput from './components/ChatInput';
import { sendMessageToWebhook, getSuggestions } from './services/apiService';
import { useChatSession } from './hooks/useChatSession';
import { QUICK_ACTIONS } from './utils/constants';

// Get iframe configuration from URL parameters or postMessage
const getIframeConfig = () => {
  const urlParams = new URLSearchParams(window.location.search);
  return {
    accessToken: urlParams.get('accessToken') || '',
    baseUrl: import.meta.env.VITE_BASE_URL || 'http://localhost:8000',
    serverUrl: urlParams.get('serverUrl') || '',
    hideControls: urlParams.get('hideControls') === 'true'
  };
};

// State management hooks
const useChatState = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(QUICK_ACTIONS); // Start with default suggestions
  const [config, setConfig] = useState(getIframeConfig());

  return {
    messages,
    setMessages,
    inputValue,
    setInputValue,
    isLoading,
    setIsLoading,
    suggestions,
    setSuggestions,
    config,
    setConfig
  };
};

function App() {
  const chatState = useChatState();
  const threadId = useChatSession();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const suggestionsFetchedRef = useRef(false);

  useEffect(() => {
    scrollToBottom();
  }, [chatState.messages]);

  // Fetch suggestions on component mount (only once)
  useEffect(() => {
    if (suggestionsFetchedRef.current) {
      console.log('Suggestions already fetched, skipping...');
      return;
    }

    const fetchSuggestions = async () => {
      try {
        console.log('Fetching suggestions...');
        suggestionsFetchedRef.current = true;
        const fetchedSuggestions = await getSuggestions(threadId, chatState.config.baseUrl);
        console.log('Fetched suggestions:', fetchedSuggestions);

        // Transform suggestions to match the expected format
        // API returns array of objects with 'prompt' field
        let suggestionsArray = [];
        if (Array.isArray(fetchedSuggestions)) {
          suggestionsArray = fetchedSuggestions.map(item =>
            typeof item === 'object' && item.prompt ? item.prompt : item
          );
        } else if (fetchedSuggestions && Array.isArray(fetchedSuggestions.suggestions)) {
          suggestionsArray = fetchedSuggestions.suggestions.map(item =>
            typeof item === 'object' && item.prompt ? item.prompt : item
          );
        }

        const formattedSuggestions = suggestionsArray.map((suggestion) => ({
          title: suggestion.length > 30 ? `${suggestion.substring(0, 30)}...` : suggestion,
          subtitle: 'Suggested question',
          action: suggestion
        }));

        console.log('Formatted suggestions:', formattedSuggestions);
        chatState.setSuggestions(formattedSuggestions);
      } catch (error) {
        console.error('Failed to fetch suggestions:', error);
        // Fallback to static suggestions if API fails
        chatState.setSuggestions(QUICK_ACTIONS);
      }
    };

    fetchSuggestions();
  }, []); // Empty dependency array - only run once on mount

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async (messageInput = chatState.inputValue) => {
    if (!messageInput.trim() || chatState.isLoading) return;

    chatState.setInputValue('');
    chatState.setIsLoading(true);

    const currentTime = new Date();

    const userMessage = {
      id: `user-${currentTime.getTime()}`,
      text: messageInput,
      sender: 'user',
      timestamp: currentTime
    };

    // Add user message and bot placeholder together
    const botMessage = {
      id: `bot-${currentTime.getTime() + 1}`,
      text: 'Thinking...',
      sender: 'bot',
      timestamp: new Date(currentTime.getTime() + 1),
      suggestions: [],
      isThinking: true
    };

    chatState.setMessages(prev => [...prev, userMessage, botMessage]);

    let currentBotMessage = botMessage;
    let fullResponse = '';
    let suggestions = [];

    try {
      console.log('Starting message send...');
      const responseData = await sendMessageToWebhook(messageInput, threadId, (chunk) => {
        console.log('Received streaming chunk:', chunk);

        // Handle streaming chunks - simplified to just text
        if (chunk.event_type === 'text' && chunk.token) {
          fullResponse += chunk.token;
          console.log('Updated full response:', fullResponse);

          // Update the message in state
          chatState.setMessages(prev =>
            prev.map(msg =>
              msg.id === currentBotMessage.id
                ? { ...msg, text: fullResponse, isThinking: false }
                : msg
            )
          );
        }
      }, chatState.config.baseUrl, chatState.config.accessToken);

      console.log('Stream complete, final response:', responseData);

      // If no streaming worked, use the fallback response
      if (responseData && (!responseData.isStreamComplete && responseData.output)) {
        const finalText = responseData.output || responseData.message || responseData.response || 'Thank you for your message. Our support team will get back to you soon.';

        chatState.setMessages(prev =>
          prev.map(msg =>
            msg.id === currentBotMessage.id
              ? {
                  ...msg,
                  text: finalText,
                  suggestions: responseData.suggestions || []
                }
              : msg
          )
        );
      }

    } catch (error) {
      console.error('Error sending message:', error);

      // Replace the placeholder with error message
      const errorMessage = {
        id: currentBotMessage.id,
        text: 'Sorry, I\'m having trouble connecting right now. Please try again later.',
        sender: 'bot',
        timestamp: new Date(),
        suggestions: []
      };

      chatState.setMessages(prev =>
        prev.map(msg =>
          msg.id === currentBotMessage.id ? errorMessage : msg
        )
      );
    } finally {
      chatState.setIsLoading(false);
    }
  };



  const handleSendMessage = (message) => {
    chatState.setInputValue(message);
    setTimeout(() => sendMessage(), 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !chatState.isLoading) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <ChatMessages
            currentMessages={chatState.messages}
            isLoading={chatState.isLoading}
            onSuggestionClick={chatState.setInputValue}
            messagesEndRef={messagesEndRef}
          />
        </div>
      </div>

      {/* Input Section */}
      <div className="p-4 md:p-6 border-t border-gray-200/50 bg-white/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <ChatInput
            value={chatState.inputValue}
            onChange={chatState.setInputValue}
            onSend={sendMessage}
            onKeyPress={handleKeyPress}
            isLoading={chatState.isLoading}
            quickActions={chatState.suggestions}
            onQuickActionClick={handleSendMessage}
            inputRef={inputRef}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
