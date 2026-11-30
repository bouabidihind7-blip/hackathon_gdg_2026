from sentence_transformers import SentenceTransformer

from rag.config import EMBEDDING_MODEL

# charger le modèle une seule fois
model = SentenceTransformer(EMBEDDING_MODEL)



def embed_texts(texts) :
    """
    Transformer une liste de textes en vecteurs
    
    Paramètre :
        texts : liste de textes
    
    Retour :
        liste de vecteurs
    """
    
    if not texts :
        return []
    
    # passage : préfixe nécessaire pour les documents avec le modèle E5
    prepared_texts = ["passage: " + text for text in texts]
    # model.encode() : pour transformer un texte en vecteur numérique(embedding)
    # normalize_embedding = True : mettre tous les vecteurs générés à une longueur mathématique égale à 1
    vectors = model.encode(prepared_texts, normalize_embeddings = True)
    
    # transformation en liste
    return vectors.tolist()



def embed_query(query) :
    """
    Transforme une question en vecteur
    
    Paramètre :
        query : question de l'utilisateur
    
    Retour :
        un vecteur
    """
    
    if not query or not query.strip():
        raise ValueError("La question est vide")
    
    prepared_query = "query: " + query
    
    vector = model.encode(prepared_query, normalize_embeddings = True)
    
    return vector.tolist()