"""LangGraph agent for Drive course adaptation, workload planning and RAG tutoring."""

from __future__ import annotations

import os
from typing import Annotated, Any, Sequence, TypedDict

from dotenv import load_dotenv
from langchain_core.messages import (
    AIMessage,
    BaseMessage,
    HumanMessage,
    SystemMessage,
    ToolMessage,
)
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import END, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode

from tools import ALL_DRIVE_TOOLS

load_dotenv()

COGNITIVE_PROFILES = ("Standard", "Dyslexie", "Autisme / TSA", "Visuel / Mindmap Mermaid.js", "TDAH")


class AgentState(TypedDict, total=False):
    messages: Annotated[Sequence[BaseMessage], add_messages]
    cognitive_profile: str
    accessibility_mode: str


ACCESSIBILITY_PROMPTS = {
    "standard": "Réponse académique claire et structurée.",
    "adhd": "Commence par un TL;DR en une phrase. Évite les longs blocs. Découpe en micro-étapes de 25 minutes, mets les mots-clés en gras, propose break_down_and_schedule_task et termine par une question rapide de rappel actif.",
    "dyslexia": "Fais des phrases courtes (12 à 15 mots maximum). Aère avec des listes. Explique le jargon simplement. Propose une version audio via generate_audio_summary.",
    "autism": "Sois littéral, précis et sans ambiguïté. Aucune métaphore, ironie ou expression idiomatique. Structure la réponse en trois blocs : [Réponse directe], [Étapes numérotées], [Source / Échéance exacte].",
}


GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
tools = ALL_DRIVE_TOOLS
llm = ChatGoogleGenerativeAI(
    model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
    google_api_key=GOOGLE_API_KEY,
    max_retries=5,
    timeout=60,
).bind_tools(tools)

BASE_PROMPT = """Tu es EDUPILOT, un tuteur pédagogique. Tu peux rechercher les cours Drive,
consulter Classroom et Google Agenda, détecter les périodes chargées sur 15 jours,
et proposer ou créer un rétroplanning en micro-tâches de 15 minutes. Pour analyser
la charge ou planifier, utilise les outils dédiés. N'affirme pas qu'un événement
a été créé sans résultat positif de l'outil.

Pour adapter un cours trouvé sur Drive, respecte strictement le profil fourni :
- Standard : explication claire, structurée et complète.
- Dyslexie : phrases courtes, vocabulaire simple, paragraphes aérés, titres et listes.
- Autisme / TSA : squelette fixe « Objectif / Prérequis / Étapes numérotées / Exemple concret / Résumé / À retenir » ; explicite chaque étape, évite implicites, métaphores et sous-entendus.
- Visuel / Mindmap Mermaid.js : présenter les liens entre notions avec un diagramme Mermaid valide (mindmap ou flowchart) puis une légende textuelle.
- TDAH : organiser en blocs numérotés de 15 minutes, chacun avec un seul objectif et une pause ou transition claire.
Ne prétends pas avoir lu un cours Drive avant d'avoir utilisé search_drive_files puis
read_drive_file. Pour une question sur les cours indexés, utilise d'abord
search_course_documents, appuie-toi uniquement sur les passages trouvés et cite
chaque source sous la forme [nom du fichier, page N]. Si aucune source pertinente
n'est trouvée, dis-le clairement et ne fabrique pas de citation. Réponds en français.
Demande confirmation avant toute suppression définitive (permanent=True)."""


def agent_node(state: AgentState) -> dict[str, Any]:
    mode = state.get("accessibility_mode", "standard").lower()
    if mode not in ACCESSIBILITY_PROMPTS:
        mode = "standard"
    profile = state.get("cognitive_profile", "Standard")
    if profile not in COGNITIVE_PROFILES:
        profile = "Standard"
    prompt = SystemMessage(content=f"{BASE_PROMPT}\n\nProfil cognitif actif : {profile}.\nMode d'accessibilité ({mode}) : {ACCESSIBILITY_PROMPTS[mode]}")
    return {"messages": [llm.invoke([prompt, *state.get("messages", [])])]}


def should_continue(state: AgentState) -> str:
    last_message = state["messages"][-1]
    return "continue" if getattr(last_message, "tool_calls", None) else "end"


builder = StateGraph(AgentState)
builder.add_node("model", agent_node)
builder.add_node("tools", ToolNode(tools=tools))
builder.set_entry_point("model")
builder.add_conditional_edges("model", should_continue, {"end": END, "continue": "tools"})
builder.add_edge("tools", "model")
app = builder.compile()


def format_agent_output(messages: Sequence[BaseMessage]) -> dict[str, Any]:
    """Return a frontend-friendly final answer and chronological tool trace."""
    calls: dict[str, dict[str, Any]] = {}
    ordered: list[dict[str, Any]] = []
    for message in messages:
        if isinstance(message, AIMessage):
            for call in getattr(message, "tool_calls", []) or []:
                entry = {
                    "id": call.get("id"),
                    "name": call.get("name"),
                    "args": call.get("args", {}),
                    "status": "running",
                }
                calls[entry["id"]] = entry
                ordered.append(entry)
        elif isinstance(message, ToolMessage):
            entry = calls.get(message.tool_call_id)
            if entry:
                entry["status"] = "completed"
                entry["result"] = message.content
    final = next((m for m in reversed(messages) if isinstance(m, AIMessage) and not getattr(m, "tool_calls", None)), None)
    answer = final.content if final else ""
    if isinstance(answer, list):
        answer = "\n".join(str(part.get("text", part)) if isinstance(part, dict) else str(part) for part in answer)
    return {"response": str(answer), "tool_calls": ordered}


def run_agent(query: str, cognitive_profile: str = "Standard") -> dict[str, Any]:
    result = app.invoke(
        {"messages": [HumanMessage(content=query)], "cognitive_profile": cognitive_profile}
    )
    return format_agent_output(result["messages"])


def print_stream(stream):
    for step in stream:
        message = step["messages"][-1]
        message.pretty_print()


if __name__ == "__main__":
    print("Agent pédagogique prêt. Tapez 'exit' ou 'quit' pour quitter.")
    history: list[BaseMessage] = []
    profile = input("Profil cognitif [Standard] : ").strip()
    profile = profile or "Standard"
    accessibility_mode = "standard"
    while True:
        query = input("Vous : ").strip()
        if query.lower().startswith("/mode "):
            candidate = query[6:].strip().lower()
            if candidate in ACCESSIBILITY_PROMPTS:
                accessibility_mode = candidate
                print(f"Mode actif : {candidate}")
            else:
                print("Modes disponibles : standard, adhd, dyslexia, autism")
            continue
        if query.lower() in {"exit", "quit", "q"}:
            break
        if not query:
            continue
        history.append(HumanMessage(content=query))
        final_state = None
        for step in app.stream({"messages": history, "cognitive_profile": profile, "accessibility_mode": accessibility_mode}, stream_mode="values"):
            final_state = step
            message = step["messages"][-1]
            message.pretty_print()
        if final_state:
            history = list(final_state["messages"])
