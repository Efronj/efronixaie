import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from "@google/genai";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize Google AI with the new SDK
// The client automatically picks up GEMINI_API_KEY from environment
const client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Single-file HTML/CSS/JS Template
const getHTML = () => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Chat Bot | Gemini 3 Intelligence</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary-gradient: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
            --bg-color: #0f172a;
            --glass-bg: rgba(30, 41, 59, 0.7);
            --glass-border: rgba(255, 255, 255, 0.1);
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --accent-glow: 0 0 25px rgba(14, 165, 233, 0.4);
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Inter', sans-serif;
        }

        body {
            background: var(--bg-color);
            background-image: 
                radial-gradient(at 0% 0%, rgba(14, 165, 233, 0.2) 0px, transparent 50%),
                radial-gradient(at 100% 100%, rgba(37, 99, 235, 0.2) 0px, transparent 50%);
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--text-main);
            overflow: hidden;
        }

        .chat-container {
            width: 100%;
            max-width: 900px;
            height: 85vh;
            background: var(--glass-bg);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border);
            border-radius: 24px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            margin: 20px;
            position: relative;
            animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .chat-header {
            padding: 24px 32px;
            border-bottom: 1px solid var(--glass-border);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .header-left {
            display: flex;
            align-items: center;
            gap: 16px;
        }

        .bot-avatar {
            width: 44px;
            height: 44px;
            background: var(--primary-gradient);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: var(--accent-glow);
            transition: transform 0.3s ease;
        }

        .bot-avatar:hover {
            transform: scale(1.05) rotate(5deg);
        }

        .chat-header h1 {
            font-family: 'Outfit', sans-serif;
            font-size: 1.25rem;
            font-weight: 600;
            letter-spacing: -0.01em;
        }

        .chat-header .status {
            font-size: 0.75rem;
            color: #10b981;
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 2px;
        }

        .status::before {
            content: '';
            width: 8px;
            height: 8px;
            background: currentColor;
            border-radius: 50%;
            box-shadow: 0 0 8px currentColor;
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }

        .model-badge {
            background: rgba(255, 255, 255, 0.05);
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.7rem;
            color: var(--text-muted);
            border: 1px solid var(--glass-border);
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        #chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 32px;
            display: flex;
            flex-direction: column;
            gap: 24px;
            scroll-behavior: smooth;
        }

        #chat-messages::-webkit-scrollbar {
            width: 6px;
        }
        #chat-messages::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
        }

        .message {
            max-width: 80%;
            padding: 16px 20px;
            border-radius: 20px;
            font-size: 0.95rem;
            line-height: 1.6;
            position: relative;
            animation: messagePop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            word-wrap: break-word;
        }

        @keyframes messagePop {
            from { opacity: 0; transform: scale(0.9) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .user-message {
            align-self: flex-end;
            background: var(--primary-gradient);
            color: white;
            border-bottom-right-radius: 4px;
            box-shadow: 0 4px 15px rgba(14, 165, 233, 0.2);
        }

        .bot-message {
            align-self: flex-start;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid var(--glass-border);
            border-bottom-left-radius: 4px;
            color: #e2e8f0;
        }

        .bot-message code {
            background: rgba(0, 0, 0, 0.3);
            padding: 2px 5px;
            border-radius: 4px;
            font-family: 'JetBrains Mono', 'Courier New', monospace;
            font-size: 0.9em;
        }

        .input-area {
            padding: 24px 32px;
            border-top: 1px solid var(--glass-border);
            display: flex;
            gap: 16px;
            align-items: center;
        }

        .input-wrapper {
            flex: 1;
            position: relative;
        }

        input {
            width: 100%;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--glass-border);
            padding: 16px 24px;
            border-radius: 16px;
            color: white;
            outline: none;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            font-size: 1rem;
        }

        input:focus {
            border-color: #0ea5e9;
            background: rgba(255, 255, 255, 0.06);
            box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.1);
        }

        button {
            background: var(--primary-gradient);
            border: none;
            padding: 16px 28px;
            border-radius: 16px;
            color: white;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            display: flex;
            align-items: center;
            gap: 10px;
            flex-shrink: 0;
        }

        button:hover {
            transform: translateY(-2px);
            box-shadow: var(--accent-glow);
            filter: brightness(1.1);
        }

        button:active {
            transform: translateY(0);
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }

        .typing-indicator {
            display: none;
            align-self: flex-start;
            padding: 12px 20px;
            background: rgba(255, 255, 255, 0.04);
            border-radius: 20px;
            gap: 6px;
            margin-bottom: 24px;
            margin-left: 32px;
        }

        .dot {
            width: 6px;
            height: 6px;
            background: var(--text-muted);
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out both;
        }

        .dot:nth-child(1) { animation-delay: -0.32s; }
        .dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
            40% { transform: scale(1.2); opacity: 1; }
        }

        @media (max-width: 640px) {
            .chat-container {
                height: 100vh;
                margin: 0;
                border-radius: 0;
            }
            .message {
                max-width: 90%;
            }
            .chat-header {
                padding: 16px 20px;
            }
            .input-area {
                padding: 16px 20px;
            }
        }
    </style>
</head>
<body>
    <div class="chat-container">
        <div class="chat-header">
            <div class="header-left">
                <div class="bot-avatar">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: white;">
                        <path d="M12 2a10 10 0 0 1 10 10c0 4.418-3.582 8-8 8s-8-3.582-8-8A10 10 0 0 1 12 2z"></path>
                        <path d="M12 11v4"></path>
                        <path d="M8 11h8"></path>
                    </svg>
                </div>
                <div>
                    <h1>Gemini 3 Assistant</h1>
                    <div class="status">System Online</div>
                </div>
            </div>
            <div class="model-badge">gemini-3-flash</div>
        </div>

        <div id="chat-messages">
            <div class="message bot-message">
                Greetings! I am powered by <strong>Gemini 3 Flash</strong>. How can I assist you today?
            </div>
        </div>

        <div id="typing-indicator" class="typing-indicator">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        </div>

        <form class="input-area" id="chat-form">
            <div class="input-wrapper">
                <input type="text" id="user-input" placeholder="Message assistant..." autocomplete="off">
            </div>
            <button type="submit" id="send-button">
                <span>Send</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
            </button>
        </form>
    </div>

    <script>
        const chatForm = document.getElementById('chat-form');
        const userInput = document.getElementById('user-input');
        const chatMessages = document.getElementById('chat-messages');
        const typingIndicator = document.getElementById('typing-indicator');
        const sendButton = document.getElementById('send-button');

        const addMessage = (text, isUser = false) => {
            const msgDiv = document.createElement('div');
            msgDiv.className = \`message \${isUser ? 'user-message' : 'bot-message'}\`;
            
            if (isUser) {
                msgDiv.textContent = text;
            } else {
                // Simple formatting for bot responses
                msgDiv.innerHTML = text.replace(/\\n/g, '<br>').replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>');
            }
            
            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        };

        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = userInput.value.trim();
            if (!message) return;

            addMessage(message, true);
            userInput.value = '';
            userInput.disabled = true;
            sendButton.disabled = true;
            
            // Show typing indicator
            typingIndicator.style.display = 'flex';
            chatMessages.scrollTop = chatMessages.scrollHeight;

            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message })
                });

                const data = await response.json();
                typingIndicator.style.display = 'none';
                userInput.disabled = false;
                sendButton.disabled = false;
                userInput.focus();

                if (data.error) {
                    addMessage('Error: ' + data.error);
                } else {
                    addMessage(data.reply);
                }
            } catch (err) {
                typingIndicator.style.display = 'none';
                userInput.disabled = false;
                sendButton.disabled = false;
                addMessage('Error: Connection lost. Please try again.');
            }
        });
    </script>
</body>
</html>
`;

// Routes
app.get('/', (req, res) => {
    res.send(getHTML());
});

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        console.log('Sending message to Gemini 3:', message);

        // Use the exact model name user provided
        const response = await client.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: message,
        });

        // The response format for @google/genai: response.text is the generated content
        const reply = response.text;

        console.log('Received reply:', reply);
        res.json({ reply });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({
            error: error.message || 'Failed to fetch Gemini AI response'
        });
    }
});

app.listen(port, () => {
    console.log(`\x1b[36m%s\x1b[0m`, `🚀 Gemini 3 Chat Bot is live at http://localhost:${port}`);
    console.log(`\x1b[33m%s\x1b[0m`, `Using model: gemini-3-flash-preview`);
});
