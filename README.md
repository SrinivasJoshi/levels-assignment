# conciseGPT

A witty, single-line AI chat assistant powered by Google's Gemini API. Built with React, TypeScript, and Vite.

## Features

- **Chat History**: Manage up to 10 conversations with 20 messages each
- **Persistent Storage**: Conversations saved in browser localStorage
- **Dark Mode**: Full dark mode support with smooth transitions
- **Smart Titles**: Automatic chat title generation using AI
- **Error Handling**: Retry failed messages with one click
- **Copy to Clipboard**: Copy any AI response instantly
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Character Limit**: 100 character input limit for concise queries

## Prerequisites

- Node.js 
- npm 
- Gemini API key 

## Setup

1. Clone the repository

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
VITE_GEMINI_API_KEY=your-api-key-here
```

Get API key from: https://aistudio.google.com/apikey

4. Start the development server:
```bash
npm run dev
```

5. Open browser and navigate to `http://localhost:5173`

## Constraints

- Maximum 10 chats (oldest deleted when exceeded)
- Maximum 20 messages per chat (oldest pruned when exceeded)
- Maximum 100 characters per user message
- No message editing or deletion
- Client-side only (no backend)

## Architecture, challenges & opinions 

I tried to keep a modular architecture, so it's easier to add additional features going forward and code is scalable thanks to TS.
When I previously built it for work I added support for JSON parsing to highlight headings (similar to chatgpt), structured responses for charts as well. 
I believe this feature-set changes rapidly (looking at chatgpt). I made a linkedin post on something similar to this: [LinkedIn Post](https://www.linkedin.com/posts/srinivas-joshi-nitk_google-open-sourced-a-new-protocol-that-nobody-activity-7407658020534407168-P--e)

The chat UI components are based on [shadcn-chat](https://shadcn-chat.vercel.app/). Some components from the library are currently unused but available for future enhancements:
- `ChatHeader`, `ChatHeaderStart`, `ChatHeaderMain`, `ChatHeaderEnd` - Could be used to add a chat-specific header with title and actions
- `ChatEventDescription` - Could be used to display message timestamps or metadata
- `ChatToolbarAddonStart` - Could be used for additional input actions (attachments, emoji, etc.)

- I spent a lot of time solving streaming. I realised from this [github-issue](https://github.com/BerriAI/litellm/issues/4339) that `sendMessageStream()` technically streams, but very short responses come as single payloads and I was using "concise answers" in system instructions :/ 

## Addition features I could have added :

1. This app can be very feature rich : Multi-modal inputs, voice support, edits and branching etc.
2. More robust error handling - currently on free tier we get a lot of 429(too many requests) which I just show with a generic error.
3. A unified design system - currently the codebase has a mix of components, we can improve this to have consistent styling. 
