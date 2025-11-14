export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  suggestions?: string[];
  isThinking?: boolean;
}

export interface QuickAction {
  title: string;
  subtitle: string;
  action: string;
}

export interface ChatConfig {
  accessToken: string;
  baseUrl: string;
  serverUrl: string;
  hideControls: boolean;
}

export interface ChatState {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  inputValue: string;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  suggestions: QuickAction[];
  setSuggestions: React.Dispatch<React.SetStateAction<QuickAction[]>>;
  config: ChatConfig;
  setConfig: React.Dispatch<React.SetStateAction<ChatConfig>>;
}

export interface StreamingChunk {
  event_type: string;
  token?: string;
  full_response?: boolean;
}

export interface ApiResponse {
  isStreamComplete?: boolean;
  output?: string;
  message?: string;
  response?: string;
  suggestions?: string[];
}

export interface SuggestionsResponse {
  suggestions?: Array<{ prompt?: string } | string>;
}

// Vite environment variables
declare global {
  interface ImportMetaEnv {
    readonly VITE_BASE_URL: string;
    readonly VITE_AGENT_ID: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}
