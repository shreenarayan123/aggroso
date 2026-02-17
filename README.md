# StepWise

A lightweight text processing automation tool. Create workflows with 2-4 AI-powered steps, run them on input text, and track execution history.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS, shadcn/ui, Lucide icons
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Neon) via Prisma ORM
- **AI/LLM**: OpenAI GPT-4o-mini

## How to Run

### Prerequisites
- Node.js 18+
- pnpm (or npm)

### Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd stepwise
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Create a `.env` file in the root with:
   ```env
   DATABASE_URL="your-neon-postgresql-url"
   OPENAI_API_KEY="your-openai-api-key"
   ```

4. Push the database schema:
   ```bash
   npx prisma db push
   ```

5. Start the dev server:
   ```bash
   pnpm dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

## Features (Done ✅)

- **Workflow Builder**: Create workflows with 2-4 steps (Clean Text, Summarize, Extract Key Points, Tag Category)
- **AI-Powered Execution**: Each step is processed by GPT-4o-mini with specialized prompts
- **Run History**: View last 5 workflow executions with input/output details
- **System Status**: Real-time health checks for Backend API, Database, and LLM
- **Input Validation**: Character limits, empty input handling, step count limits
- **Persistent Storage**: PostgreSQL database for workflows and run history

## Not Done / Future Improvements

- User authentication
- Drag-and-drop step reordering
- Custom step types (user-defined prompts)
- Workflow templates / presets
- Real-time streaming of step outputs
- Export run results as PDF/JSON
- Dark mode toggle
- Rate limiting on API routes
