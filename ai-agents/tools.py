import io
import os
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload, MediaIoBaseDownload
from pypdf import PdfReader
from langchain_core.tools import tool

# Niveau d'accès maximal sur Google Drive
SCOPES = ['https://www.googleapis.com/auth/drive']
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CREDENTIALS_PATH = os.path.join(BASE_DIR, 'credentials.json')
TOKEN_PATH = os.path.join(BASE_DIR, 'token.json')
WORKSPACE_DIR = os.path.join(BASE_DIR, 'Hackathon_ai')

def get_drive_service():
  """Initialise et retourne le service Google Drive v3 via OAuth 2.0."""
  creds = None
  if os.path.exists(TOKEN_PATH):
    creds = Credentials.from_authorized_user_file(TOKEN_PATH, SCOPES)

  if not creds or not creds.valid:
    if creds and creds.expired and creds.refresh_token:
      creds.refresh(Request())
    else:
      flow = InstalledAppFlow.from_client_secrets_file(
          CREDENTIALS_PATH, SCOPES
      )
      creds = flow.run_local_server(port=0)
    with open(TOKEN_PATH, 'w') as token:
      token.write(creds.to_json())

  return build('drive', 'v3', credentials=creds)


# Instance globale du service utilisée par les outils
drive_service = get_drive_service()




@tool
def search_drive_files(query: str = '', max_results: int = 10) -> list | str:
  """Recherche des fichiers ou dossiers dans Google Drive.

  Args:
      query: Mot-clé à chercher dans le nom du fichier. Laisser vide pour
        lister les fichiers récents.
      max_results: Nombre maximum de résultats à retourner (défaut: 10).
  """
  try:
    q_filter = 'trashed = false'
    if query:
      q_filter = f"name contains '{query}' and trashed = false"

    results = (
        drive_service.files()
        .list(
            q=q_filter,
            pageSize=max_results,
            orderBy='modifiedTime desc',
            fields='files(id, name, mimeType, modifiedTime, webViewLink)',
        )
        .execute()
    )
    files = results.get('files', [])
    return (
        files
        if files
        else f"Aucun fichier trouvé pour la recherche : '{query}'."
    )
  except Exception as e:
    return f'Erreur lors de la recherche : {str(e)}'

@tool
def read_drive_file(file_id: str, mime_type: str) -> str:
  """Lit et extrait le contenu texte d'un fichier Google Drive (Google Docs, Sheets, PDF, TXT, MD, CSV).

  Args:
      file_id: L'identifiant unique (ID) du fichier sur Google Drive.
      mime_type: Le type MIME exact du fichier (obtenu via
        search_drive_files).
  """
  try:
    fh = io.BytesIO()

    # Exportation pour les formats natifs Google Workspace
    if mime_type == 'application/vnd.google-apps.document':
      request = drive_service.files().export_media(
          fileId=file_id, mimeType='text/plain'
      )
    elif mime_type == 'application/vnd.google-apps.spreadsheet':
      request = drive_service.files().export_media(
          fileId=file_id, mimeType='text/csv'
      )
    elif mime_type == 'application/vnd.google-apps.presentation':
      request = drive_service.files().export_media(
          fileId=file_id, mimeType='text/plain'
      )
    else:
      # Téléchargement direct pour les fichiers standards (PDF, TXT, CSV, etc.)
      request = drive_service.files().get_media(fileId=file_id)

    downloader = MediaIoBaseDownload(fh, request)
    done = False
    while not done:
      _, done = downloader.next_chunk()

    fh.seek(0)

    # Extraction spécifique pour les PDF
    if mime_type == 'application/pdf':
      reader = PdfReader(fh)
      text = '\n'.join(page.extract_text() or '' for page in reader.pages)
      return (
          text
          if text.strip()
          else 'Le PDF semble vide ou ne contient que des images scannées.'
      )

    return fh.read().decode('utf-8', errors='ignore')
  except Exception as e:
    return f'Erreur lors de la lecture du fichier {file_id} : {str(e)}'


# =====================================================================
# 2. GÉNÉRATION ET UPLOAD
# =====================================================================

@tool
def generate_local_file(filename: str, content: str) -> str:
  """Crée un fichier texte localement (Markdown, TXT, CSV, JSON, code) avant de l'uploader.

  Args:
      filename: Le nom du fichier avec son extension (ex: 'synthese.md',
        'notes.txt', 'data.csv').
      content: Le contenu complet à écrire dans le fichier.
  """
  try:
    os.makedirs(WORKSPACE_DIR, exist_ok=True)
    filepath = os.path.join(WORKSPACE_DIR, filename)
    with open(filepath, 'w', encoding='utf-8') as f:
      f.write(content)
    return filepath
  except Exception as e:
    return f'Erreur lors de la création locale de {filename} : {str(e)}'

@tool
def upload_to_drive(
    filepath: str,
    drive_filename: str,
    folder_id: str = None,
    convert_to_google_doc: bool = False,
) -> dict | str:
  """Envoie un fichier local vers Google Drive.

  Args:
      filepath: Le chemin local du fichier (retourné par generate_local_file).
      drive_filename: Le nom final du fichier sur Google Drive.
      folder_id: Optionnel. L'ID du dossier de destination sur Drive.
      convert_to_google_doc: Si True, convertit le fichier texte/Markdown en
        Google Doc natif.
  """
  try:
    if not os.path.exists(filepath):
      return f"Erreur : le fichier local '{filepath}' n'existe pas."

    file_metadata = {'name': drive_filename}
    if folder_id:
      file_metadata['parents'] = [folder_id]
    if convert_to_google_doc:
      file_metadata['mimeType'] = 'application/vnd.google-apps.document'

    media = MediaFileUpload(filepath, resumable=True)
    uploaded = (
        drive_service.files()
        .create(
            body=file_metadata, media_body=media, fields='id, name, webViewLink'
        )
        .execute()
    )
    return uploaded
  except Exception as e:
    return f"Erreur lors de l'upload vers Drive : {str(e)}"


# =====================================================================
# 3. GESTION ET ADMINISTRATION (ACCÈS MAXIMAL)
# =====================================================================

@tool
def create_drive_folder(
    folder_name: str, parent_folder_id: str = None
) -> dict | str:
  """Crée un nouveau dossier sur Google Drive.

  Args:
      folder_name: Le nom du dossier à créer.
      parent_folder_id: Optionnel. L'ID du dossier parent.
  """
  try:
    metadata = {
        'name': folder_name,
        'mimeType': 'application/vnd.google-apps.folder',
    }
    if parent_folder_id:
      metadata['parents'] = [parent_folder_id]

    folder = (
        drive_service.files()
        .create(body=metadata, fields='id, name, webViewLink')
        .execute()
    )
    return folder
  except Exception as e:
    return f'Erreur lors de la création du dossier : {str(e)}'

@tool
def update_drive_file(
    file_id: str, new_filepath: str = None, new_name: str = None
) -> dict | str:
  """Met à jour le contenu et/ou le nom d'un fichier existant sur Google Drive.

  Args:
      file_id: L'ID du fichier à modifier.
      new_filepath: Optionnel. Chemin local du nouveau fichier qui remplacera
        l'ancien contenu.
      new_name: Optionnel. Nouveau nom à donner au fichier.
  """
  try:
    body = {'name': new_name} if new_name else {}
    media = MediaFileUpload(new_filepath, resumable=True) if new_filepath else None

    updated = (
        drive_service.files()
        .update(
            fileId=file_id,
            body=body,
            media_body=media,
            fields='id, name, webViewLink',
        )
        .execute()
    )
    return updated
  except Exception as e:
    return f'Erreur lors de la mise à jour du fichier {file_id} : {str(e)}'

@tool
def move_drive_file(file_id: str, target_folder_id: str) -> dict | str:
  """Déplace un fichier ou un dossier vers un autre dossier Google Drive.

  Args:
      file_id: L'ID du fichier à déplacer.
      target_folder_id: L'ID du dossier de destination.
  """
  try:
    file = drive_service.files().get(fileId=file_id, fields='parents').execute()
    previous_parents = ','.join(file.get('parents', []))

    moved = (
        drive_service.files()
        .update(
            fileId=file_id,
            addParents=target_folder_id,
            removeParents=previous_parents,
            fields='id, name, parents, webViewLink',
        )
        .execute()
    )
    return moved
  except Exception as e:
    return f'Erreur lors du déplacement du fichier : {str(e)}'

@tool
def share_drive_file(file_id: str, email: str, role: str = 'reader') -> str:
  """Partage un fichier ou dossier avec un utilisateur par e-mail.

  Args:
      file_id: L'ID du fichier à partager.
      email: L'adresse e-mail du destinataire.
      role: Le niveau de droit ('reader' pour lecture, 'commenter' pour
        commentaire, 'writer' pour modification).
  """
  try:
    permission = {'type': 'user', 'role': role, 'emailAddress': email}
    drive_service.permissions().create(
        fileId=file_id, body=permission, sendNotificationEmail=True
    ).execute()
    return (
        f'Fichier {file_id} partagé avec {email} en tant que {role}.'
    )
  except Exception as e:
    return f'Erreur lors du partage : {str(e)}'

@tool
def trash_or_delete_drive_file(file_id: str, permanent: bool = False) -> str:
  """Met un fichier à la corbeille ou le supprime définitivement.

  Args:
      file_id: L'ID du fichier à supprimer.
      permanent: Si False (défaut), envoie à la corbeille. Si True, supprime
        définitivement sans récupération possible.
  """
  try:
    if permanent:
      drive_service.files().delete(fileId=file_id).execute()
      return f'Fichier {file_id} supprimé définitivement.'
    else:
      drive_service.files().update(
          fileId=file_id, body={'trashed': True}
      ).execute()
      return f'Fichier {file_id} déplacé dans la corbeille.'
  except Exception as e:
    return f'Erreur lors de la suppression : {str(e)}'


# Liste exportable directement pour la configuration de l'agent Gemini
ALL_DRIVE_TOOLS = [
    search_drive_files,
    read_drive_file,
    generate_local_file,
    upload_to_drive,
    create_drive_folder,
    update_drive_file,
    move_drive_file,
    share_drive_file,
    trash_or_delete_drive_file,
]