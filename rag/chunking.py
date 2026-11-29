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
            new_start = max(end - overlap, start + 1)

            # Si on tombe au milieu d'un mot, on se cale sur le début d'un mot
            if new_start < end and text[new_start - 1] != " ":
                next_space = text.find(" ", new_start, end)
                if next_space != -1:
                    new_start = next_space + 1          # on avance au mot suivant
                else:
                    prev_space = text.rfind(" ", start, new_start)
                    if prev_space != -1:
                        new_start = prev_space + 1      # sinon on recule au début du mot

            start = new_start

    return chunks