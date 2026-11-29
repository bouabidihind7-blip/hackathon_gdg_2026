import fitz


def load_pdf(file_path) :
    """
    Extrait le texte d'un PDF page par page.
    
    Paramètre :
        file_path : chemin du fichier PDF
    
    Retour :
        une liste de dictionnaire contenant :
        - page : numéro de la page
        - text : texte extrait
    """

    pages = []
    
    try :
        pdf = fitz.open(file_path) # pdf est un document
        
        for page_number, page in enumerate(pdf, start = 1) :
            text = page.get_text("text")
            pages.append({"page" : page_number, "text" : text})
        
        pdf.close()
        
        return pages
    
    except Exception as error :
        raise RuntimeError(f"Erreur lors de la lecture du PDF : {error}")