"""Configuration du module RAG."""
import os

# --- Découpage en chunks (en nombre de caractères) ---
CHUNK_SIZE = 800       # taille maximale d'un morceau de texte
CHUNK_OVERLAP = 100    # chevauchement entre deux morceaux consécutifs

# --- Recherche ---
TOP_K = 5              # nombre de passages renvoyés par la recherche

# --- Embeddings (à confirmer avec l'équipe) ---
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "intfloat/multilingual-e5-base")
EMBEDDING_DIMENSION = int(os.getenv("EMBEDDING_DIMENSION", "768"))

# --- Base de données PostgreSQL ---
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "5432"))
DB_NAME = os.getenv("DB_NAME", "edupilot")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")