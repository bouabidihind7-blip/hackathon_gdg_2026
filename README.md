# MINDIX

MINDIX is a career-development learning platform. The repository keeps the interface, API, AI agents, and retrieval-augmented generation (RAG) in separate folders:

- `frontend/` — React, TypeScript, and Vite application.
- `backend/` — reserved for the Python/FastAPI application.
- `ai-agents/` — reserved for agent behavior, prompts, tools, and orchestration.
- `rag/` — reserved for document ingestion, indexing, retrieval, and RAG context.

The AI agents and RAG components are separate responsibilities. The backend will connect them through defined API and service contracts.

The frontend dependency list and locked versions are documented in [`frontend/requirements.txt`](frontend/requirements.txt). npm installs from `frontend/package.json` and `frontend/package-lock.json`.

## Run the frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

The backend, agent, and RAG folders currently contain structure notes only; implementation will be added when those parts are ready.
