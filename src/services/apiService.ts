// src/services/apiService.ts
import { StreamingChunk, ApiResponse, SuggestionsResponse } from '../types';

const API_CONFIG = {
  baseURL: import.meta.env.VITE_BASE_URL,
  agentId: import.meta.env.VITE_AGENT_ID,
  endpoints: {
    ask: '/agents/ask/stream',
    suggestions: '/agents/' + import.meta.env.VITE_AGENT_ID + '/suggestion-prompts'
  }
};

export const sendMessageToWebhook = async (
  message: string,
  threadId: string,
  onChunk: (chunk: StreamingChunk) => void,
  baseUrl: string = API_CONFIG.baseURL,
  accessToken?: string
): Promise<ApiResponse | null> => {
  const params = new URLSearchParams({
    agent_id: API_CONFIG.agentId,
    message: message,
    thread_id: threadId
  });

  const webhookUrl = baseUrl + API_CONFIG.endpoints.ask + '?' + params.toString();

  console.log('Making request to:', webhookUrl);

  const headers: Record<string, string> = {
    'accept': 'application/json',
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers
  });

  console.log('Response status:', response.status, 'headers:', Object.fromEntries(response.headers.entries()));

  if (!response.ok) {
    console.error('Response not ok:', response.status);
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  // Parse Server-Sent Events (SSE) format
  try {
    const reader = response.body?.getReader();
    if (reader) {
      const decoder = new TextDecoder();
      let buffer = '';

      console.log('Starting to read SSE streaming response...');
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          console.log('SSE stream complete');
          return { isStreamComplete: true };
        }

        buffer += decoder.decode(value, { stream: true });

        // Process complete SSE messages
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim(); // Remove 'data: ' prefix

            if (data === '[DONE]') {
              console.log('Received [DONE] signal');
              return { isStreamComplete: true };
            }

            try {
              const parsed = JSON.parse(data);
              console.log('Parsed SSE data:', parsed);

              if (parsed.event_type === 'text' && parsed.token) {
                // Send token to callback
                if (onChunk) {
                  onChunk({
                    event_type: 'text',
                    token: parsed.token,
                    full_response: false
                  });
                }
              }
            } catch (parseError) {
              console.log('Failed to parse SSE data:', data, parseError);
            }
          }
        }
      }
    }
  } catch (streamError) {
    console.log('SSE streaming failed:', streamError);
  }

  // Fallback: return JSON response for non-streaming endpoints
  try {
    const data = await response.json();
    console.log('Fallback JSON response:', data);
    return data;
  } catch (jsonError) {
    console.log('Response is not JSON, might be streaming');
    return null;
  }
};

export const getSuggestions = async (threadId: string, baseUrl: string = API_CONFIG.baseURL, accessToken?: string): Promise<any[]> => {
  try {
    console.log('Fetching suggestions from:', baseUrl + API_CONFIG.endpoints.suggestions);
    const headers: Record<string, string> = {
      'accept': 'application/json',
    };

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(baseUrl + API_CONFIG.endpoints.suggestions, {
      method: 'GET',
      headers
    });

    console.log('Suggestions response status:', response.status);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Suggestions API response:', data);
    return data.suggestions || data || [];
  } catch (error) {
    console.error('Failed to get suggestions:', error);
    return [];
  }
};
