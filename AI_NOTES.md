# AI Notes

## What AI Was Used For

- **Frontend scaffolding**: Initial UI component generation using v0.dev (Vercel's AI tool) for the layout, pages, and component structure with shadcn/ui and Tailwind CSS.
- **Backend development**: AI-assisted creation of API routes, Prisma schema, and OpenAI integration code.
- **Code integration**: AI helped wire together the frontend context with backend API calls.
- **Documentation**: AI assisted in writing README, this file, and other documentation.

## What I Checked Myself

- **Database schema design**: Verified table relationships, cascade deletes, and field types match the application's needs.
- **API route correctness**: Tested each endpoint manually to ensure correct request/response handling.
- **Environment configuration**: Manually configured Neon PostgreSQL connection and OpenAI API key.
- **Input validation**: Verified that empty inputs, too-long texts, and missing workflow names are handled properly.
- **Error handling**: Checked that failed LLM calls and database errors return appropriate error responses.
- **Status page**: Verified health checks actually ping the database and OpenAI API in real-time.

## LLM Provider & Model

- **Provider**: OpenAI
- **Model**: GPT-4o-mini
- **Why**: GPT-4o-mini offers an excellent balance of quality, speed, and cost:
  - Fast response times (typically under 2 seconds per step)
  - High-quality text processing for summarization, extraction, and classification
  - Very cost-effective compared to GPT-4o or GPT-4
  - Reliable API with good uptime
  - Sufficient capability for the text processing tasks in this app (cleaning, summarizing, extracting key points, categorizing)
