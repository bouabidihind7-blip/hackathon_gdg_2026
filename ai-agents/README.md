# AI Agents

The LangGraph agent is defined in `agent_schema.py`; its tools are in
`tools.py`. For course-related questions, the agent uses
`search_course_documents`, which calls `rag.rag_service.search` and returns
passages with the source filename and page number for citations. Documents
must already be indexed in the RAG database.

## Run the agent

From the repository root, activate the Python environment containing the
agent and RAG dependencies, set `GOOGLE_API_KEY` and the RAG database
variables (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`), then
run:

```powershell
python .\ai-agents\agent_schema.py
```

Ask a question about a topic present in an indexed course PDF. The agent
should retrieve relevant passages and cite them as `[filename, page N]`.
To verify the retrieval layer independently, call
`rag.rag_service.search("your course question")` in the same environment and
confirm that its `passages` contain `text`, `source`, and `page`.

If Google token refresh fails with `invalid_scope`, the agent starts a
browser-based OAuth consent flow for the configured scopes and saves the
replacement token after authorization.
