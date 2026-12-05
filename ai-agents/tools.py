import datetime
import io
import os
import sys
from google.auth.exceptions import RefreshError
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload, MediaIoBaseDownload
from langchain_core.tools import tool
from pypdf import PdfReader

# Niveau d'accès : Drive + Classroom (lecture) + Calendar (écriture)
SCOPES = [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly',
    'https://www.googleapis.com/auth/calendar',
]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CREDENTIALS_PATH = os.path.join(BASE_DIR, 'credentials.json')
TOKEN_PATH = os.path.join(BASE_DIR, 'token.json')
WORKSPACE_DIR = os.path.join(BASE_DIR, 'Hackathon_ai')


def get_google_credentials():
  """Initialise et retourne les identifiants OAuth 2.0 pour Drive, Classroom et Calendar."""
  creds = None
  if os.path.exists(TOKEN_PATH):
    creds = Credentials.from_authorized_user_file(TOKEN_PATH, SCOPES)

  if not creds or not creds.valid:
    if creds and creds.expired and creds.refresh_token:
      try:
        creds.refresh(Request())
      except RefreshError as error:
        if 'invalid_scope' not in str(error).lower():
          raise
        flow = InstalledAppFlow.from_client_secrets_file(
            CREDENTIALS_PATH, SCOPES
        )
        creds = flow.run_local_server(port=0, prompt='consent')
    else:
      flow = InstalledAppFlow.from_client_secrets_file(
          CREDENTIALS_PATH, SCOPES
      )
      creds = flow.run_local_server(port=0)
    with open(TOKEN_PATH, 'w') as token:
      token.write(creds.to_json())

  return creds


# Instances globales des services Google utilisées par les outils
creds = get_google_credentials()
drive_service = build('drive', 'v3', credentials=creds)
classroom_service = build('classroom', 'v1', credentials=creds)
calendar_service = build('calendar', 'v3', credentials=creds)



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
 
# =====================================================================
# 4. GOOGLE CLASSROOM & AGENDA (CALENDAR)
# =====================================================================


@tool
def list_classroom_courses() -> list | str:
  """Liste tous les cours actifs de l'étudiant sur Google Classroom."""
  try:
    results = classroom_service.courses().list(courseStates=['ACTIVE']).execute()
    courses = results.get('courses', [])
    if not courses:
      return 'Aucun cours actif trouvé sur Google Classroom.'
    return [
        {'id': c['id'], 'name': c['name'], 'section': c.get('section', '')}
        for c in courses
    ]
  except Exception as e:
    return f'Erreur lors de la récupération des cours Classroom : {str(e)}'


@tool
def get_classroom_assignments(course_id: str) -> list | str:
  """Récupère les devoirs, travaux et dates limites (deadlines) d'un cours Google Classroom.

  Args:
      course_id: L'identifiant (ID) du cours obtenu via list_classroom_courses.
  """
  try:
    results = (
        classroom_service.courses()
        .courseWork()
        .list(courseId=course_id)
        .execute()
    )
    works = results.get('courseWork', [])
    if not works:
      return 'Aucun devoir trouvé pour ce cours.'

    assignments = []
    for w in works:
      due = w.get('dueDate')
      due_str = (
          f"{due['year']}-{due['month']:02d}-{due['day']:02d}"
          if due
          else 'Pas de date limite'
      )
      assignments.append({
          'id': w['id'],
          'title': w['title'],
          'description': w.get('description', 'Aucune description'),
          'due_date': due_str,
          'link': w.get('alternateLink', ''),
      })
    return assignments
  except Exception as e:
    return f'Erreur lors de la récupération des devoirs : {str(e)}'


@tool
def add_event_to_calendar(
    title: str,
    date_yyyy_mm_dd: str,
    description: str = '',
    start_hour: str = '09:00',
    duration_hours: int = 1,
) -> dict | str:
  """Ajoute un événement ou une session de révision dans Google Agenda (Calendar).

  Args:
      title: Titre de l'événement (ex: 'Rendu TP Big Data' ou 'Révision SQL').
      date_yyyy_mm_dd: Date au format AAAA-MM-JJ (ex: '2026-12-05').
      description: Détails ou consignes du devoir.
      start_hour: Heure de début au format HH:MM (défaut: '09:00').
      duration_hours: Durée en heures (défaut: 1).
  """
  try:
    start_dt = datetime.datetime.strptime(
        f'{date_yyyy_mm_dd} {start_hour}', '%Y-%m-%d %H:%M'
    )
    end_dt = start_dt + datetime.timedelta(hours=duration_hours)

    event = {
        'summary': title,
        'description': description,
        'start': {
            'dateTime': start_dt.isoformat(),
            'timeZone': 'Africa/Casablanca',
        },
        'end': {
            'dateTime': end_dt.isoformat(),
            'timeZone': 'Africa/Casablanca',
        },
    }

    created_event = (
        calendar_service.events()
        .insert(calendarId='primary', body=event)
        .execute()
    )
    return {
        'status': 'Événement ajouté avec succès',
        'title': created_event.get('summary'),
        'link': created_event.get('htmlLink'),
    }
  except Exception as e:
    return f"Erreur lors de l'ajout à l'agenda : {str(e)}"


@tool
def search_course_documents(query: str) -> str:
  """Recherche des extraits de cours pertinents dans les documents indexés.

  Args:
      query: Question ou sujet à rechercher dans les documents de cours.
  """
  try:
    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if project_root not in sys.path:
      sys.path.insert(0, project_root)

    # Charger le service à la demande évite d'initialiser le modèle RAG au démarrage.
    from rag.rag_service import search

    passages = search(query).get('passages', [])
    if not passages:
      return 'Aucun extrait pertinent trouvé dans les documents de cours indexés.'

    return '\n\n'.join(
        f"[Source : {passage['source']}, page {passage['page']}]\n"
        f"{passage['text']}"
        for passage in passages
    )
  except Exception as e:
    return f"Erreur lors de la recherche dans les documents de cours : {str(e)}"


# Liste exportable directement pour la configuration de l'agent
ALL_DRIVE_TOOLS = [
    search_drive_files,
    read_drive_file,
    generate_local_file,
    upload_to_drive,
    create_drive_folder,
    update_drive_file,
    move_drive_file,
    share_drive_file,
    list_classroom_courses,
    get_classroom_assignments,
    add_event_to_calendar,
    search_course_documents,
]

