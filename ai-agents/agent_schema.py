"""LangGraph agent for Drive course adaptation, workload planning and RAG tutoring."""

from __future__ import annotations

import os
import json
from typing import Annotated, Any, Sequence, TypedDict

from dotenv import load_dotenv
from langchain_core.messages import (
    AIMessage,
    BaseMessage,
    HumanMessage,
    SystemMessage,
    ToolMessage,
)
from langchain_openai import ChatOpenAI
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


tools = ALL_DRIVE_TOOLS
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "openai").strip().lower()
if LLM_PROVIDER == "gemini":
    from langchain_google_genai import ChatGoogleGenerativeAI

    _base_llm = ChatGoogleGenerativeAI(
        model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        google_api_key=os.getenv("GOOGLE_API_KEY"),
        max_retries=5,
        timeout=60,
    )
elif LLM_PROVIDER == "openai":
    _base_llm = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        temperature=0,
        max_retries=5,
        timeout=60,
    )
else:
    raise ValueError("LLM_PROVIDER doit être 'openai' ou 'gemini'.")
llm = _base_llm.bind_tools(ALL_DRIVE_TOOLS)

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
    selected_profiles = [item.strip() for item in profile.split("+") if item.strip()]
    if not selected_profiles or any(item not in COGNITIVE_PROFILES for item in selected_profiles):
        profile = "Standard"
    else:
        profile = " + ".join(selected_profiles)
    prompt = SystemMessage(content=(
        f"{BASE_PROMPT}\n\nModes cognitifs actifs : {profile}.\n"
        f"Accessibility mode ({mode}): {ACCESSIBILITY_PROMPTS[mode]}"
    ))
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


def generate_competency_assessment(context: dict[str, Any]) -> str:
    """Generate a domain-specific competency quiz with accessible wording."""
    if not GOOGLE_API_KEY:
        raise RuntimeError("GOOGLE_API_KEY is not configured.")

    mode_mapping = {
        "Autisme": "Autisme / TSA",
        "TDAH": "TDAH",
        "Dyslexie": "Dyslexie",
    }
    modes = [mode_mapping.get(mode, mode) for mode in context.get("cognitive_profiles", [])]
    modes = [mode for mode in modes if mode in COGNITIVE_PROFILES and mode != "Standard"]
    mode_text = " + ".join(modes) if modes else "Standard"

    system_prompt = f"""Tu es l'agent pédagogique FocusFlow. Génère une évaluation de compétences de départ,
adaptée au domaine ou au métier fourni. Ce n'est pas un diagnostic médical. Évalue les connaissances
et savoir-faire du domaine à partir du niveau d'expérience communiqué.

Le contenu doit rester le même niveau de compétence quel que soit le mode, mais sa présentation
doit suivre les modes actifs : {mode_text}.
- Standard : formulations directes, équilibrées et sans surcharge.
- Dyslexie : phrases et choix courts, vocabulaire courant, une seule idée par question, aucune double négation.
- TDAH : une consigne concrète par question, énoncé très court, choix concis, aucune limite de temps.
- Autisme / TSA : contexte explicite, critères précis, étapes logiques, aucune métaphore ni sous-entendu.
Si plusieurs modes sont actifs, applique-les tous.

Retourne uniquement un objet JSON valide, sans Markdown, de cette forme :
{{"title":"...","introduction":"...","questions":[{{"competency":"...","prompt":"...","choices":["...","...","...","..."],"correct_index":0,"explanation":"..."}}]}}
Crée exactement 5 questions. Chaque question a exactement 4 choix et une seule bonne réponse.
correct_index est un index commençant à zéro (0, 1, 2 ou 3).
Les questions doivent être concrètes, varier les compétences et correspondre au domaine ou métier ciblé.
L'explication de la réponse doit enseigner quelque chose, pas seulement dire que c'est juste ou faux.
Réponds en français."""

    model = ChatGoogleGenerativeAI(
        model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        google_api_key=GOOGLE_API_KEY,
        max_retries=2,
        timeout=90,
        response_mime_type="application/json",
    )
    result = model.invoke([
        SystemMessage(content=system_prompt),
        HumanMessage(content=json.dumps(context, ensure_ascii=False)),
    ])
    content = result.content
    if isinstance(content, list):
        content = "\n".join(
            str(part.get("text", part)) if isinstance(part, dict) else str(part)
            for part in content
        )
    return str(content)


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
