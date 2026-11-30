"""Pipeline d'indexation : PDF -> texte -> chunks -> vecteurs -> base."""
from pathlib import Path

from rag.pdf_loader import load_pdf          # P4 (amie)
from rag.text_cleaner import clean_text      # P4 (amie)
from rag.chunking import split_into_chunks   # moi
from rag.embeddings import embed_texts       # P4 (amie)
from rag.vector_store import save_chunks     # P4 (amie)


def ingest_pdf(file_path, doc_name=None):
    """Indexe un PDF et renvoie un petit résumé.

    retour : {"doc_name": str, "pages": int, "chunks": int}
    """
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Fichier introuvable : {file_path}")
    if path.suffix.lower() != ".pdf":
        raise ValueError("Seuls les fichiers PDF sont acceptés")

    doc_name = doc_name or path.name

    # 1. Lire le PDF : [{"page": 1, "text": "..."}, ...]
    pages = load_pdf(str(path))

    # 2. Nettoyer le texte de chaque page
    cleaned = [{"page": p["page"], "text": clean_text(p["text"])} for p in pages]

    # 3. Découper en chunks
    chunks = split_into_chunks(cleaned)
    if not chunks:
        raise ValueError("Aucun texte extrait (PDF scanné ou vide ?)")

    # 4. Transformer chaque chunk en vecteur
    vectors = embed_texts([c["text"] for c in chunks])

    # 5. Enregistrer en base
    save_chunks(doc_name, chunks, vectors)

    return {"doc_name": doc_name, "pages": len(pages), "chunks": len(chunks)}