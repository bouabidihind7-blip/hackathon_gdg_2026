"""Recherche des passages pertinents pour une question."""
from rag.config import TOP_K
from rag.embeddings import embed_query        # P4 (amie)
from rag.vector_store import search_similar   # P4 (amie)


def retrieve(question, top_k=TOP_K):
    """Renvoie les passages les plus proches de la question.

    retour : [{"text": "...", "page": 4, "source": "cours.pdf", "score": 0.82}, ...]
    """
    question = (question or "").strip()
    if not question:
        raise ValueError("La question est vide")

    # 1. Transformer la question en vecteur
    query_vector = embed_query(question)

    # 2. Chercher les vecteurs les plus proches dans la base
    return search_similar(query_vector, top_k)


def build_context(passages):
    """Assemble les passages en un texte prêt à mettre dans le prompt du LLM,
    avec la source de chaque extrait pour que l'agent puisse la citer."""
    blocks = []
    for i, p in enumerate(passages, start=1):
        blocks.append(f"[{i}] ({p['source']}, page {p['page']})\n{p['text']}")
    return "\n\n".join(blocks)