"""Découpage du texte en chunks (morceaux) avec chevauchement."""
from rag.config import CHUNK_SIZE, CHUNK_OVERLAP


def split_into_chunks(pages, chunk_size=CHUNK_SIZE, overlap=CHUNK_OVERLAP):
    """Découpe une liste de pages en chunks.

    pages : [{"page": 1, "text": "..."}, ...]
    retour : [{"text": "...", "page": 1, "chunk_index": 0}, ...]
    """
    if overlap >= chunk_size:
        raise ValueError("overlap doit être plus petit que chunk_size")

    chunks = []
    chunk_index = 0

    for page in pages:
        text = page["text"].strip()
        start = 0

        while start < len(text):
            end = min(start + chunk_size, len(text))

            # On évite de couper un mot en deux : on recule jusqu'au dernier espace
            if end < len(text):
                last_space = text.rfind(" ", start, end)
                if last_space > start:
                    end = last_space

            piece = text[start:end].strip()
            if piece:
                chunks.append({
                    "text": piece,
                    "page": page["page"],
                    "chunk_index": chunk_index,
                })
                chunk_index += 1

            if end >= len(text):
                break

            # On recule de `overlap` caractères pour le chunk suivant (chevauchement)
            start = max(end - overlap, start + 1)

    return chunks