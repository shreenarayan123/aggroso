# Prompts Used

Records of prompts used during app development. Agent responses, API keys, and sensitive data are excluded.

---

## 1. Frontend Generation (v0.dev)

**Purpose**: Generate initial frontend UI

```
Build a "StepWise" web app using Next.js App Router, Tailwind CSS,
and shadcn/ui with a fixed left sidebar navigation. The app needs these pages:
1. Home page — Hero section, stat cards, recent workflows and runs
2. Builder page — Form to create/edit workflow with drag-and-drop steps
3. Runner page — Select workflow, input text, run and view execution progress
4. History page — Last 5 runs as expandable accordion cards
5. Status page — System health dashboard with service status cards
Design: Clean, minimal, professional. Blue primary color. Geist font.
```

---

## 2. Backend Implementation

**Purpose**: Create the complete backend with database and AI integration

```
Frontend is near ready for this app. Create backend for it and complete it.
Build a web app where I can:
- create a simple "workflow" with 2–4 steps (clean text, summarize, extract key points, tag category)
- run the workflow on an input text
- see the output of each step  
- see a simple run history (last 5 runs)

Requirements:
- A simple home page with clear steps
- A status page showing health of backend, database, and llm connection
- Basic handling for empty/wrong input
- README, AI_NOTES.md, ABOUTME.md, PROMPTS_USED.md
```

---

## 3. LLM Step Prompts (used at runtime)

**Clean Text**:
```
You are a text cleaning assistant. Clean the following text by removing extra
whitespace, fixing typos, removing meaningless special characters, and
normalizing punctuation. Return ONLY the cleaned text.
```

**Summarize**:
```
You are a summarization assistant. Provide a clear, concise summary in 2-4
sentences capturing all key information. Return ONLY the summary.
```

**Extract Key Points**:
```
You are a key points extraction assistant. Extract 3-7 main key points as
bullet points starting with "•". Return ONLY the bullet points.
```

**Tag Category**:
```
You are a text classification assistant. Categorize text into: Business,
Technology, Science, Health, Education, Entertainment, Sports, Politics,
Environment, Finance, Lifestyle, or Other. Return comma-separated list.
```
