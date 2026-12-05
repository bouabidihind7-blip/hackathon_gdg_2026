from typing import Annotated, Sequence, TypedDict
from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import END, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode
from tools import ALL_DRIVE_TOOLS
from dotenv import load_dotenv
import os

load_dotenv()

class AgentState(TypedDict):
  messages: Annotated[Sequence[BaseMessage], add_messages]


GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# 1. Connexion des outils Google Drive au modèle
tools = ALL_DRIVE_TOOLS
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite", api_key=GOOGLE_API_KEY
).bind_tools(tools)


# 2. Nœud de réflexion de l'agent
def agent_node(state: AgentState) -> AgentState:
  system_prompt = SystemMessage(
      content=(
          "Tu es un assistant IA pédagogique autonome (EDUPILOT) connecté à"
          " Google Drive, Google Classroom et Google Agenda. Utilise tes"
          " outils pour gérer les fichiers Drive, consulter les cours et"
          " devoirs Classroom, et planifier les échéances ou révisions dans"
          " l'agenda. Pour toute question pédagogique sur les cours, notions,"
          " exercices ou révisions, utilise d'abord l'outil"
          " search_course_documents et privilégie les documents de cours"
          " indexés. Appuie tes réponses sur les extraits retournés et"
          " cite les sources sous la forme [nom du fichier, page N]. Si aucun"
          " extrait pertinent n'est trouvé, indique-le clairement et"
          " n'invente pas de contenu provenant des documents. Demande toujours"
          " confirmation avant une suppression définitive (permanent=True)."
      )
  )
  response = llm.invoke([system_prompt] + list(state["messages"]))
  return {"messages": [response]}


def should_continue(state: AgentState) -> str:
  last_message = state["messages"][-1]
  if not last_message.tool_calls:
    return "end"
  return "continue"


# 3. Construction du graphe LangGraph
graph = StateGraph(AgentState)
graph.add_node("model", agent_node)
graph.add_node("tools", ToolNode(tools=tools))

graph.set_entry_point("model")
graph.add_conditional_edges(
    "model", should_continue, {"end": END, "continue": "tools"}
)
graph.add_edge("tools", "model")

app = graph.compile()


def print_stream(stream):
  for s in stream:
    message = s["messages"][-1]
    message.pretty_print()


# 4. Boucle interactive dans le CLI (avec mémoire de conversation)
if __name__ == "__main__":
  print("\n✅ Agent Google Drive prêt ! (Tape 'exit' ou 'quit' pour quitter)\n")
  conversation_history = []

  while True:
    user_input = input("Toi : ")
    if user_input.strip().lower() in ["exit", "quit", "q"]:
      break
    if not user_input.strip():
      continue

    conversation_history.append(HumanMessage(content=user_input))

    # Exécution de l'agent et récupération de tout l'historique mis à jour
    final_state = None
    for step in app.stream(
        {"messages": conversation_history}, stream_mode="values"
    ):
      final_state = step
      step["messages"][-1].pretty_print()

    if final_state:
      conversation_history = list(final_state["messages"])