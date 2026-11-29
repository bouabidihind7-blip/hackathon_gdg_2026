"""Configuration du module RAG."""
import os

# --- Découpage en chunks (en nombre de caractères) ---
CHUNK_SIZE = 800       # taille maximale d'un morceau de texte
CHUNK_OVERLAP = 100    # chevauchement entre deux morceaux consécutifs

# --- Recherche ---
TOP_K = 5              # nombre de passages renvoyés par la recherche

# --- Embeddings (valeurs provisoires, à aligner avec l'équipe) ---
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "")
EMBEDDING_DIMENSION = int(os.getenv("EMBEDDING_DIMENSION", "768"))

# --- Base de données ---
DATABASE_URL = os.getenv("DATABASE_URL", "")