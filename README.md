# Chatbot UI with Webhook Integration

A modern, TypeScript-based chatbot interface that integrates with webhook APIs for real-time conversations.

## Features

- 🎨 Modern UI with Tailwind CSS
- ⚡ Real-time streaming responses
- 🔐 JWT token authentication
- 📱 Responsive design
- 🎯 TypeScript for type safety
- 🚀 Vite for fast development

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the HTML demo page:
   - Open `index.html` in your browser
   - This will iframe the React app with a dummy access token

## API Integration

The chatbot sends requests to `localhost:8000` with the following:

### Authentication
- Uses Bearer token authentication
- Token is passed via URL parameter: `?accessToken=dummy_access_token_12345`

### Endpoints

#### Send Message (Streaming)
```
POST http://localhost:8000/agents/ask/stream?agent_id={agentId}&message={message}&thread_id={threadId}
Authorization: Bearer {accessToken}
```

#### Get Suggestions
```
GET http://localhost:8000/agents/{agentId}/suggestion-prompts
Authorization: Bearer {accessToken}
```

### Response Format

#### Streaming Response
Server-Sent Events format:
```
data: {"event_type": "text", "token": "Hello"}
data: {"event_type": "text", "token": " world"}
data: [DONE]
```

#### Suggestions Response
```json
{
  "suggestions": [
    {"prompt": "What is my account balance?"},
    {"prompt": "How do I transfer money?"}
  ]
}
```

## Configuration

Environment variables in `.env`:
```
VITE_BASE_URL=http://localhost:8000
VITE_AGENT_ID=your-agent-id
```

## Usage

1. Start your backend API server on `localhost:8000`
2. Open `index.html` in a browser
3. The iframe will load the chatbot with the dummy access token
4. Start chatting!

## Development

### Project Structure

```
src/
├── components/     # React components
├── hooks/         # Custom React hooks
├── services/      # API service functions
├── types/         # TypeScript type definitions
├── utils/         # Utility functions and constants
└── main.tsx       # Application entry point
```

### Building

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Demo

The `index.html` file provides a complete demo that:
- Iframes the React chatbot application
- Passes a dummy access token via URL parameters
- Points to `localhost:8000` for API calls
- Provides a clean, professional interface

Simply open `index.html` in any modern web browser to see the chatbot in action!
