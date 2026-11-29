import psycopg
from pgvector.psycopg import register_vector

from rag.config import (
    DB_HOST,
    DB_PORT,
    DB_NAME,
    DB_USER,
    DB_PASSWORD
)


def get_connection() :
    """
    Etablit une connexion avec PostgreSQL
    et active l'adaptation des vecteurs pgvector
    
    Retour :
        une connexion PostgreSQL
    """
    
    try :
        
        connection = psycopg.connect(
            host = DB_HOST,
            port = DB_PORT,
            dbname = DB_NAME,
            user = DB_USER,
            password = DB_PASSWORD
        )
        # Permet à psycopg de communiquer avec pgvector
        register_vector(connection)
        
        return connection
    
    except Exception as error :
        raise RuntimeError(f"Erreur de connexion à PostgresSQL : {error}")