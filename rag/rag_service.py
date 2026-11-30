"""Point d'entrée principal du RAG, utilisé par le backend (P2) et les agents (P3)."""
from rag.config import TOP_K
from rag.ingestion import ingest_pdf
from rag.retrieval import retrieve, build_context


def ingest_document(file_path, doc_name=None):
    """Indexe un PDF. Utilisé par le backend lors d'un upload.

    retour : {"doc_name": str, "pages": int, "chunks": int}
    """
    return ingest_pdf(file_path, doc_name)


def search(question, top_k=TOP_K):
    """Cherche les passages pertinents. Utilisé par les agents.

    retour : {
        "question": str,
        "passages": [{"text", "page", "source", "score"}, ...],
        "context": str   # passages assemblés, prêts pour le prompt du LLM
    }
    """
    passages = retrieve(question, top_k)
    return {
        "question": question,
        "passages": passages,
        "context": build_context(passages),
    }