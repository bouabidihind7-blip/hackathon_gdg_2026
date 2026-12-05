# Backend

The FastAPI backend signs short-lived Metabase guest-embed tokens. The Metabase secret stays server-side in `backend/.env`; never add it to frontend code.

## Enable the local dashboard embed

1. In Metabase, enable guest embedding in **Embedding hub → Security**.
2. Open the student dashboard, choose **Share → Embed → Guest**, and publish it.
3. Copy the embedding secret into `METABASE_EMBEDDING_SECRET_KEY` in `backend/.env`.
4. Copy `.env.example` to `.env` and set `METABASE_DASHBOARD_ID=2` for the dashboard URL `/dashboard/2-performance-apprenant`.
5. Start the API:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The `/api/metabase/dashboard-token` endpoint issues a ten-minute token for this fixed demo dashboard. It does not accept a learner ID from the browser; the Metabase questions are currently filtered to the single fictitious learner.

## AI competency assessment

The profile form sends learners to `/assessment` after saving. The page calls
`POST /api/assessment/generate`; the backend invokes the LangChain agent's
Gemini model and validates a five-question quiz before returning it. The quiz
uses the learner's study domain or target career, study and experience level,
stated skills, learning goal, and selected cognitive modes. Names, email, and
age are not sent to the model.

Copy `.env.example` to `.env` and set `GOOGLE_API_KEY` to a Google AI Studio
key. Then install the expanded backend and agent dependencies and start the API:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Run the frontend with `npm run dev` in `frontend`. Vite proxies `/api` requests
to the local backend. The profile needs a study domain or target career before
the agent can tailor the quiz.

Before using real student data, authenticate each student in the backend and derive a locked learner parameter from that trusted session. The current AI-style text is demonstration data (`agent_demo`), not output from a live AI evaluation.
