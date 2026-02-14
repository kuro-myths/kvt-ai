<div align="center">

# [KVT]-AI

### All-in-One AI Development Platform

_Build, automate, and deploy with AI — 100% privacy-first._

[![License: MIT](https://img.shields.io/badge/License-MIT-6c5ce7.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688.svg)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6.svg)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.12-3776ab.svg)](https://python.org/)

---

**Chat** · **Code AI** · **Workflow Builder** · **Workspace Canvas** · **Terminal** · **Reports** · **File Manager** · **GitHub Integration** · **VTuber AI** · **Image AI** · **Video AI**

</div>

---

## Overview

KVT-AI is an all-in-one AI development platform that combines chat, code generation, workflow automation, visual design, terminal integration, and more — all in one unified interface. Built with privacy as a core principle, KVT-AI lets you choose between fully local AI (Ollama), GitHub Copilot, or external APIs (OpenAI, Anthropic Claude, Google Gemini).

### Why KVT-AI?

- **Privacy-first**: Run everything locally with Ollama — zero data leaves your machine
- **Multi-provider**: Switch between Ollama, GitHub Copilot, OpenAI, Claude, Gemini seamlessly
- **All-in-one**: Chat, code, workflow, design, terminal, reports — no need for 10 different tools
- **Open source**: MIT licensed, fully customizable, self-hostable

---

## Features

### Core AI Features

| Feature       | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| **AI Chat**   | Multi-provider chat with streaming, model selection, and conversation history |
| **Code AI**   | Analyze, refactor, fix bugs, generate tests, optimize code                    |
| **Image AI**  | Generate image prompts and creative descriptions                              |
| **VTuber AI** | Create VTuber character concepts, personas, and scripts                       |
| **Video AI**  | Generate video scripts, storyboards, and production plans                     |

### Unique Platform Features

| Feature                 | Description                                                     |
| ----------------------- | --------------------------------------------------------------- |
| **Workflow Builder**    | n8n-style drag-and-drop automation pipeline with 12+ node types |
| **Workspace Canvas**    | Figma/Canva-style visual design canvas with code export         |
| **Integrated Terminal** | Full terminal emulator with AI-powered code editor              |
| **Report Generator**    | Create reports, dashboards, and docs with charts, tables, stats |
| **File Manager**        | AI-assisted file browsing, editing, and project management      |
| **GitHub Integration**  | OAuth login, repo management, file push, code browsing          |

### Privacy Modes

| Mode         | Icon  | Description                                     |
| ------------ | ----- | ----------------------------------------------- |
| **Local**    | `[L]` | 100% offline — Ollama only, zero external calls |
| **GitHub**   | `{G}` | GitHub Copilot integration with token auth      |
| **External** | `[E]` | Cloud APIs (OpenAI, Claude, Gemini)             |
| **Strict**   | `[!]` | Maximum privacy — blocks all external network   |

---

## Tech Stack

### Frontend

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5.5
- **Styling**: TailwindCSS 3.4 + custom KVT design system
- **State**: Zustand 4.5
- **Theme**: Dark futuristic with `#6c5ce7` accent

### Backend

- **Framework**: FastAPI (Python 3.12)
- **Database**: PostgreSQL + SQLAlchemy 2.0 (async)
- **Cache**: Redis
- **Auth**: JWT + GitHub OAuth
- **AI**: Ollama, OpenAI, Anthropic, Google GenAI SDKs

### Infrastructure

- **Container**: Docker + Docker Compose
- **Reverse Proxy**: Nginx (optional)
- **OS**: Cross-platform (Windows, macOS, Linux)

---

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) v18+ (v24 recommended)
- [Python](https://python.org/) 3.10+
- [Ollama](https://ollama.com/) (for local AI)
- [Docker](https://docs.docker.com/get-docker/) (optional, for containers)
- [Git](https://git-scm.com/)

### Quick Start (Manual)

#### 1. Clone the repository

```bash
git clone https://github.com/kuro-myths/kvt-ai.git
cd kvt-ai
```

#### 2. Setup environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

#### 3. Install and run the backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 4. Install and run the frontend

```bash
cd frontend
npm install
npm run dev
```

#### 5. Open the app

Navigate to [http://localhost:3000](http://localhost:3000)

### Quick Start (Docker)

```bash
git clone https://github.com/kuro-myths/kvt-ai.git
cd kvt-ai
cp .env.example .env
docker-compose up --build
```

Services:

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Setup Ollama (Local AI)

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull a model (choose one)
ollama pull llama3          # General purpose
ollama pull codellama       # Code generation
ollama pull mistral         # Fast and capable

# Ollama runs on http://localhost:11434
```

---

## Project Structure

```
kvt-ai/
├── backend/
│   ├── auth/               # JWT authentication
│   ├── providers/           # AI provider system
│   │   ├── base_provider.py
│   │   ├── local_provider.py    # Ollama
│   │   ├── github_provider.py   # GitHub Copilot
│   │   ├── external_provider.py # OpenAI/Claude/Gemini
│   │   └── manager.py          # Provider manager
│   ├── routes/              # API endpoints
│   │   ├── chat.py
│   │   ├── github.py
│   │   ├── project.py
│   │   ├── providers.py
│   │   └── settings_route.py
│   ├── main.py              # FastAPI entry
│   ├── config.py            # Settings
│   ├── database.py          # DB connection
│   └── models.py            # SQLAlchemy models
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── dashboard/
│       │   │   ├── chat/        # AI Chat
│       │   │   ├── workflow/    # Workflow Builder
│       │   │   ├── workspace/   # Visual Canvas
│       │   │   ├── terminal/    # Terminal + Editor
│       │   │   ├── reports/     # Report Generator
│       │   │   ├── files/       # File Manager
│       │   │   ├── project/     # Project Creator
│       │   │   ├── github/      # GitHub Integration
│       │   │   ├── code/        # Code AI
│       │   │   ├── image/       # Image AI
│       │   │   ├── vtuber/      # VTuber AI
│       │   │   ├── video/       # Video AI
│       │   │   └── settings/    # Settings
│       │   └── auth/            # OAuth callbacks
│       ├── components/          # Shared components
│       └── lib/                 # API client + store
├── docker-compose.yml
├── .env.example
├── LICENSE
└── README.md
```

---

## API Endpoints

| Method | Endpoint                                | Description                  |
| ------ | --------------------------------------- | ---------------------------- |
| `POST` | `/api/chat/send`                        | Send message to AI provider  |
| `GET`  | `/api/chat/models`                      | List available models        |
| `GET`  | `/api/providers/`                       | List AI providers            |
| `GET`  | `/api/providers/{name}`                 | Get provider details         |
| `GET`  | `/api/github/login`                     | GitHub OAuth login           |
| `GET`  | `/api/github/callback`                  | OAuth callback               |
| `GET`  | `/api/github/repos`                     | List user repos              |
| `GET`  | `/api/github/repos/{owner}/{repo}`      | Get repo contents            |
| `POST` | `/api/github/repos/create`              | Create new repo              |
| `POST` | `/api/github/repos/{owner}/{repo}/push` | Push file                    |
| `GET`  | `/api/project/templates`                | List project templates       |
| `POST` | `/api/project/create`                   | Create project from template |
| `POST` | `/api/project/generate-file`            | AI generate file             |
| `GET`  | `/api/settings/privacy`                 | Get privacy mode             |
| `POST` | `/api/settings/privacy`                 | Set privacy mode             |
| `GET`  | `/api/settings/info`                    | App information              |

---

## Configuration

Create a `.env` file based on `.env.example`:

```env
# Database
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/kvtai

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key-here
JWT_ALGORITHM=HS256

# Ollama (Local - Free)
OLLAMA_BASE_URL=http://localhost:11434

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# External APIs (Optional)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=AI...
```

---

## Sponsors

KVT-AI is open source and free to use. If you find it valuable, consider sponsoring!

### Diamond Sponsors

<table>
  <tr>
    <td align="center">
      <br/><sub><b>Your Company Here</b></sub><br/>
      <sub>Premier placement + custom features</sub>
    </td>
  </tr>
</table>

> Diamond sponsors get: logo on README, priority feature requests, direct support channel, custom integrations

### Gold Sponsors

<table>
  <tr>
    <td align="center">
      <sub><b>Become a Gold Sponsor</b></sub><br/>
      <sub>Logo + priority support</sub>
    </td>
    <td align="center">
      <sub><b>Open Slot</b></sub><br/>
      <sub>Logo + priority support</sub>
    </td>
    <td align="center">
      <sub><b>Open Slot</b></sub><br/>
      <sub>Logo + priority support</sub>
    </td>
  </tr>
</table>

> Gold sponsors get: logo on README, priority issue resolution, monthly updates

### Community Sponsors

Support KVT-AI development:

- [GitHub Sponsors](https://github.com/sponsors/kuro-myths)
- Star this repo
- Share with your network
- Contribute code or documentation

> Community sponsors get: name listed below, contributor badge, early access to features

---

## Contributing

Contributions are welcome! Please read our guidelines:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Setup

```bash
# Frontend (hot reload)
cd frontend && npm run dev

# Backend (auto reload)
cd backend && uvicorn main:app --reload

# Both with Docker
docker-compose up --build
```

---

## Roadmap

- [x] Multi-provider AI chat
- [x] Privacy mode system
- [x] GitHub integration
- [x] Project template generator
- [x] Code AI (analyze/refactor/fix)
- [x] Workflow builder (n8n-style)
- [x] Workspace canvas (Figma-style)
- [x] Integrated terminal + code editor
- [x] Report/document generator
- [x] File manager with AI
- [ ] Real-time collaboration
- [ ] Plugin system
- [ ] Mobile responsive dashboard
- [ ] Custom AI model training
- [ ] Voice input/output
- [ ] AI agent marketplace

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with AI, for AI developers.**

[KVT]-AI &copy; 2024 [kuro-myths](https://github.com/kuro-myths)

</div>
