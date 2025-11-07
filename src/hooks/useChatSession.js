import { useMemo } from 'react';

export const useChatSession = () => {
  const threadId = useMemo(() => 'thread_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9), []);

  return threadId;
};

export const useChatPagination = (messages) => {
  const messagesPerPage = 10;
  const totalPages = Math.ceil(messages.length / messagesPerPage);

  const getCurrentPageMessages = (currentPage) => {
    const startIndex = (currentPage - 1) * messagesPerPage;
    return messages.slice(startIndex, startIndex + messagesPerPage);
  };

  return {
    messagesPerPage,
    totalPages,
    getCurrentPageMessages
  };
};
