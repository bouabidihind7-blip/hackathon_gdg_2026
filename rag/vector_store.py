from rag.database import get_connection


def save_chunks(doc_name, chunks, vectors) :
    """
    Entregistre les chunks et leurs vecteurs dans PostgreSQL
    
    Paramètres :
        doc_name : nom du document
        chunks : liste des chunks
        vectors : liste des vecteurs associés
    """
    
    if len(chunks) != len(vectors) :
        raise ValueError("Le nombre de chunks doit être égale au nombre de vecteurs.")
    
    if not chunks :
        return
    
    connection = get_connection()
    
    try :
        
        with connection.cursor() as cursor :
            
            for chunk, vector in zip(chunks, vectors) :
                cursor.execute(
                    """
                    INSERT INTO document_chunks
                    (source, page_number, chunk_index, content, embedding)
                    VALUES (%s, %s, %s, %s, %s)
                    ON CONFLICT (source, page_number, chunk_index)
                    DO UPDATE SET
                        content = EXCLUDED.content,
                        embedding = EXCLUDED.embedding
                    """,
                    (
                        doc_name,
                        chunk["page"],
                        chunk["chunk_index"],
                        chunk["text"],
                        vector
                    )
                )
        connection.commit()
        
    except Exception :
        
        connection.rollback()
        raise
    
    finally :
        
        connection.close()
        
def search_similar(query_vector, top_k) :
    """
    Recherche les chunks les plus proches du vecteur de la question
    
    Paramètres :
        query_vector : vecteur de la question
        top_k : le nombre de résultat souhaités
        
    Retour :
        liste de passages avec leur source,
        leur page et leur score de similarité
    """
    
    connection = get_connection()
    
    try :
        with connection.cursor() as cursor :
            cursor.execute(
                """
                SELECT
                    content,
                    page_number,
                    source,
                    1 - (embedding <=> %s::vector) AS score

                FROM document_chunks

                ORDER BY embedding <=> %s::vector

                LIMIT %s
                """,
                (
                    query_vector,
                    query_vector,
                    top_k
                )
            )
            
            results = cursor.fetchcall()
            
        passages = []
        
        for result in results :
            
            passages.append({
                "text" : result[0],
                "page" : result[1],
                "source" : result[2],
                "score" : float(result[3])
            })
        return passages
    
    finally :
        
        connection.close()