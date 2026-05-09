# AutoResearch - Car Research Chat App

AI-powered car research assistant that searches the web for reviews, pricing, reliability data, and comparisons. Built with Agno (Python agent framework) and React.

## Architecture

- **Backend**: Python + Agno framework + FastAPI
  - Agent powered by Llama 3.1 via Ollama (runs locally, no API key needed)
  - Custom `CarReviewTools` toolkit with DuckDuckGo web search
  - Tools: review search, car comparison, pricing lookup, reliability check
- **Frontend**: React + TypeScript + Vite
  - UI: shadcn/ui components, Tailwind CSS v4, Radix UI primitives
  - Icons: lucide-react

## Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- [Ollama](https://ollama.com) installed and running

### Install Ollama and pull the model

```bash
# Install Ollama from https://ollama.com then:
ollama pull llama3.1
```

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Run the server
python -m uvicorn main:app --reload --port 8001
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Features

- Chat with an AI assistant about any car
- Search real-time web reviews from automotive sites
- Compare two cars side by side
- Look up pricing and trim levels
- Check reliability ratings and common issues
- Markdown-rendered responses with source links
