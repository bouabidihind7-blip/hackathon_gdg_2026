import re


def clean_text(text) :
    """
    Nettoie un texte extrait d'un PDF
    
    Paramètre :
        text : texte brut
    
    Retour :
        Texte nettoyé
    """
    
    if not text :
        return ""
    
    # Remplacer les espaces et tabulations multiples
    text = re.sub(r"[ \t]+", " ", text)
    
    # Réduire les retours à la ligne multiples
    text = re.sub(r"\n+", "\n", text)
    
    # Supprimer les espaces au début et à la fin
    text = text.strip()
    
    return text