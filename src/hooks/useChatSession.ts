import { useMemo } from 'react';

export const useChatSession = (): string => {
  const threadId = useMemo(() => 'thread_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9), []);

  return threadId;
};
