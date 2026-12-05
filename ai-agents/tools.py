import datetime
import io
import os
import sys
from zoneinfo import ZoneInfo

import google_auth_httplib2
import httplib2
from google.auth.exceptions import RefreshError
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload, MediaIoBaseDownload
from langchain_core.tools import tool
from pypdf import PdfReader

# Niveau d'accès : Drive + Classroom (lecture) + Calendar (lecture/écriture)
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
TIMEZONE = 'Africa/Casablanca'


def get_google_credentials() -> Credentials:
  """Initialise et rafraîchit les identifiants OAuth 2.0 pour Drive, Classroom et Calendar."""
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

    with open(TOKEN_PATH, 'w', encoding='utf-8') as token:
      token.write(creds.to_json())

  return creds


def get_service(service_name: str, version: str):
  """Crée une instance fraîche et thread-safe du service Google avec timeout de 30s."""
  creds = get_google_credentials()
  authorized_http = google_auth_httplib2.AuthorizedHttp(
      creds, http=httplib2.Http(timeout=30)
  )
  return build(
      service_name,
      version,
      http=authorized_http,
      cache_discovery=False,
  )


# =====================================================================
# 1. GOOGLE DRIVE : RECHERCHE ET LECTURE
# =====================================================================


@tool
def search_drive_files(query: str = '', max_results: int = 10) -> list | str:
  """Recherche des fichiers ou dossiers dans Google Drive.

  Args:
      query: Mot-clé à chercher dans le nom du fichier. Laisser vide pour
        lister les fichiers récents.
      max_results: Nombre maximum de résultats à retourner (défaut: 10).
  """
  try:
    drive_service = get_service('drive', 'v3')
    q_filter = 'trashed = false'
    if query:
      safe_query = query.replace('\\', '\\\\').replace("'", "\\'")
      q_filter = f"name contains '{safe_query}' and trashed = false"

    results = (
        drive_service.files()
        .list(
            q=q_filter,
            pageSize=max_results,
            orderBy='modifiedTime desc',
            fields='files(id, name, mimeType, modifiedTime, webViewLink)',
        )
        .execute(num_retries=3)
    )
    files = results.get('files', [])
    return (
        files
        if files
        else f"Aucun fichier trouvé pour la recherche : '{query}'."
    )
  except Exception as e:
    return f'Erreur lors de la recherche Drive : {str(e)}'


@tool
def read_drive_file(file_id: str, mime_type: str) -> str:
  """Lit et extrait le contenu texte d'un fichier Google Drive (Google Docs, Sheets, PDF, TXT, MD, CSV).

  Args:
      file_id: L'identifiant unique (ID) du fichier sur Google Drive.
      mime_type: Le type MIME exact du fichier (obtenu via
        search_drive_files).
  """
  try:
    drive_service = get_service('drive', 'v3')
    fh = io.BytesIO()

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
      request = drive_service.files().get_media(fileId=file_id)

    downloader = MediaIoBaseDownload(fh, request)
    done = False
    while not done:
      _, done = downloader.next_chunk()

    fh.seek(0)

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
    safe_filename = os.path.basename(filename)
    filepath = os.path.join(WORKSPACE_DIR, safe_filename)
    with open(filepath, 'w', encoding='utf-8') as f:
      f.write(content)
    return filepath
  except Exception as e:
    return f'Erreur lors de la création locale de {filename} : {str(e)}'


@tool
def upload_to_drive(
    filepath: str,
    drive_filename: str,
    folder_id: str | None = None,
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

    drive_service = get_service('drive', 'v3')
    file_metadata: dict = {'name': drive_filename}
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
        .execute(num_retries=3)
    )
    return uploaded
  except Exception as e:
    return f"Erreur lors de l'upload vers Drive : {str(e)}"


# =====================================================================
# 3. GESTION ET ADMINISTRATION DRIVE
# =====================================================================


@tool
def create_drive_folder(
    folder_name: str, parent_folder_id: str | None = None
) -> dict | str:
  """Crée un nouveau dossier sur Google Drive.

  Args:
      folder_name: Le nom du dossier à créer.
      parent_folder_id: Optionnel. L'ID du dossier parent.
  """
  try:
    drive_service = get_service('drive', 'v3')
    metadata: dict = {
        'name': folder_name,
        'mimeType': 'application/vnd.google-apps.folder',
    }
    if parent_folder_id:
      metadata['parents'] = [parent_folder_id]

    folder = (
        drive_service.files()
        .create(body=metadata, fields='id, name, webViewLink')
        .execute(num_retries=3)
    )
    return folder
  except Exception as e:
    return f'Erreur lors de la création du dossier : {str(e)}'


@tool
def update_drive_file(
    file_id: str,
    new_filepath: str | None = None,
    new_name: str | None = None,
) -> dict | str:
  """Met à jour le contenu et/ou le nom d'un fichier existant sur Google Drive.

  Args:
      file_id: L'ID du fichier à modifier.
      new_filepath: Optionnel. Chemin local du nouveau fichier qui remplacera
        l'ancien contenu.
      new_name: Optionnel. Nouveau nom à donner au fichier.
  """
  try:
    drive_service = get_service('drive', 'v3')
    body = {'name': new_name} if new_name else {}
    media = (
        MediaFileUpload(new_filepath, resumable=True) if new_filepath else None
    )

    updated = (
        drive_service.files()
        .update(
            fileId=file_id,
            body=body,
            media_body=media,
            fields='id, name, webViewLink',
        )
        .execute(num_retries=3)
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
    drive_service = get_service('drive', 'v3')
    file = (
        drive_service.files()
        .get(fileId=file_id, fields='parents')
        .execute(num_retries=3)
    )
    previous_parents = ','.join(file.get('parents', []))

    moved = (
        drive_service.files()
        .update(
            fileId=file_id,
            addParents=target_folder_id,
            removeParents=previous_parents,
            fields='id, name, parents, webViewLink',
        )
        .execute(num_retries=3)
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
    drive_service = get_service('drive', 'v3')
    permission = {'type': 'user', 'role': role, 'emailAddress': email}
    drive_service.permissions().create(
        fileId=file_id, body=permission, sendNotificationEmail=True
    ).execute(num_retries=3)
    return f'Fichier {file_id} partagé avec {email} en tant que {role}.'
  except Exception as e:
    return f'Erreur lors du partage : {str(e)}'


# =====================================================================
# 4. GOOGLE CLASSROOM & AGENDA (CALENDAR)
# =====================================================================


@tool
def list_classroom_courses() -> list | str:
  """Liste tous les cours actifs de l'étudiant sur Google Classroom."""
  try:
    classroom_service = get_service('classroom', 'v1')
    results = (
        classroom_service.courses()
        .list(courseStates=['ACTIVE'])
        .execute(num_retries=3)
    )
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
    classroom_service = get_service('classroom', 'v1')
    results = (
        classroom_service.courses()
        .courseWork()
        .list(courseId=course_id)
        .execute(num_retries=3)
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
def list_calendar_events(days_ahead: int = 15) -> list | str:
  """Récupère les événements de Google Agenda sur les prochains jours pour analyser la charge cognitive et les créneaux libres.

  Args:
      days_ahead: Nombre de jours à analyser à partir d'aujourd'hui (défaut:
        15).
  """
  try:
    calendar_service = get_service('calendar', 'v3')
    tz = ZoneInfo(TIMEZONE)
    now = datetime.datetime.now(tz)
    time_max = now + datetime.timedelta(days=days_ahead)

    events_result = (
        calendar_service.events()
        .list(
            calendarId='primary',
            timeMin=now.isoformat(),
            timeMax=time_max.isoformat(),
            singleEvents=True,
            orderBy='startTime',
        )
        .execute(num_retries=3)
    )
    events = events_result.get('items', [])
    if not events:
      return f'Aucun événement prévu dans les {days_ahead} prochains jours.'

    formatted_events = []
    for ev in events:
      start = ev['start'].get('dateTime', ev['start'].get('date'))
      end = ev['end'].get('dateTime', ev['end'].get('date'))
      formatted_events.append({
          'id': ev['id'],
          'title': ev.get('summary', 'Sans titre'),
          'description': ev.get('description', ''),
          'start': start,
          'end': end,
      })
    return formatted_events
  except Exception as e:
    return f"Erreur lors de la lecture de l'agenda : {str(e)}"


@tool
def add_event_to_calendar(
    title: str,
    date_yyyy_mm_dd: str,
    description: str = '',
    start_hour: str = '09:00',
    duration_minutes: int = 15,
) -> dict | str:
  """Ajoute un événement ou une micro-session de révision dans Google Agenda (Calendar).

  Args:
      title: Titre de l'événement (ex: 'Micro-révision SQL - Bloc 1' ou 'Rendu
        TP Big Data').
      date_yyyy_mm_dd: Date au format AAAA-MM-JJ (ex: '2026-12-05').
      description: Détails ou objectif concret de la session.
      start_hour: Heure de début au format HH:MM (défaut: '09:00').
      duration_minutes: Durée en minutes (défaut: 15 pour les micro-tâches
        TDAH).
  """
  try:
    calendar_service = get_service('calendar', 'v3')
    start_dt = datetime.datetime.strptime(
        f'{date_yyyy_mm_dd} {start_hour}', '%Y-%m-%d %H:%M'
    )
    end_dt = start_dt + datetime.timedelta(minutes=duration_minutes)

    event = {
        'summary': title,
        'description': description,
        'start': {
            'dateTime': start_dt.isoformat(),
            'timeZone': TIMEZONE,
        },
        'end': {
            'dateTime': end_dt.isoformat(),
            'timeZone': TIMEZONE,
        },
    }

    created_event = (
        calendar_service.events()
        .insert(calendarId='primary', body=event)
        .execute(num_retries=3)
    )
    return {
        'status': 'Événement ajouté avec succès',
        'title': created_event.get('summary'),
        'start': start_dt.isoformat(),
        'duration_minutes': duration_minutes,
        'link': created_event.get('htmlLink'),
    }
  except Exception as e:
    return f"Erreur lors de l'ajout à l'agenda : {str(e)}"


# =====================================================================
# 5. RAG : RECHERCHE DANS LES COURS INDEXÉS
# =====================================================================


@tool
def analyze_cognitive_load(days_ahead: int = 15) -> dict | str:
  """Croise les devoirs Classroom et l'agenda pour repérer les jours chargés.

  Args:
      days_ahead: Fenêtre d'analyse limitée à 15 jours.
  """
  try:
    days_ahead = max(1, min(int(days_ahead), 15))
    tz = ZoneInfo(TIMEZONE)
    now = datetime.datetime.now(tz)
    horizon = now + datetime.timedelta(days=days_ahead)
    classroom = get_service('classroom', 'v1')
    calendar = get_service('calendar', 'v3')
    courses = classroom.courses().list(courseStates=['ACTIVE']).execute(num_retries=3).get('courses', [])
    assignments = []
    daily = {}
    for offset in range(days_ahead + 1):
      day = (now.date() + datetime.timedelta(days=offset)).isoformat()
      daily[day] = {'date': day, 'calendar_events': 0, 'assignments_due': 0, 'event_titles': [], 'risk': 'faible'}
    for course in courses:
      works = classroom.courses().courseWork().list(courseId=course['id']).execute(num_retries=3).get('courseWork', [])
      for work in works:
        due = work.get('dueDate')
        if due:
          due_date = datetime.date(due['year'], due['month'], due['day'])
          day = due_date.isoformat()
          if day in daily:
            assignments.append({'course': course.get('name', 'Cours'), 'title': work.get('title', 'Devoir'), 'due_date': day, 'description': work.get('description', '')[:400]})
            daily[day]['assignments_due'] += 1
    events = calendar.events().list(calendarId='primary', timeMin=now.isoformat(), timeMax=horizon.isoformat(), singleEvents=True, orderBy='startTime').execute(num_retries=3).get('items', [])
    for event in events:
      raw_start = event.get('start', {}).get('dateTime', event.get('start', {}).get('date'))
      if raw_start and raw_start[:10] in daily:
        daily[raw_start[:10]]['calendar_events'] += 1
        daily[raw_start[:10]]['event_titles'].append(event.get('summary', 'Sans titre'))
    for item in daily.values():
      score = item['calendar_events'] + 2 * item['assignments_due']
      item['risk'] = 'élevé' if score >= 5 else 'modéré' if score >= 3 else 'faible'
    return {'window_days': days_ahead, 'assignments': assignments, 'daily_load': list(daily.values()), 'high_load_days': [d['date'] for d in daily.values() if d['risk'] == 'élevé'], 'method': 'Indice indicatif: événements + 2 × devoirs; risque élevé à partir de 5.'}
  except Exception as e:
    return f"Erreur lors de l'analyse de la charge : {str(e)}"


@tool
def create_study_microplan(days_ahead: int = 15, sessions_per_assignment: int = 2) -> dict | str:
  """Planifie des micro-séances de 15 minutes dans les créneaux libres avant les devoirs.

  Args:
      days_ahead: Horizon limité à 15 jours.
      sessions_per_assignment: Séances par devoir, de 1 à 4.
  """
  try:
    days_ahead = max(1, min(int(days_ahead), 15))
    sessions_per_assignment = max(1, min(int(sessions_per_assignment), 4))
    tz = ZoneInfo(TIMEZONE)
    now = datetime.datetime.now(tz)
    horizon = now + datetime.timedelta(days=days_ahead)
    classroom = get_service('classroom', 'v1')
    calendar = get_service('calendar', 'v3')
    courses = classroom.courses().list(courseStates=['ACTIVE']).execute(num_retries=3).get('courses', [])
    assignments = []
    for course in courses:
      works = classroom.courses().courseWork().list(courseId=course['id']).execute(num_retries=3).get('courseWork', [])
      for work in works:
        due = work.get('dueDate')
        if due:
          due_date = datetime.date(due['year'], due['month'], due['day'])
          if now.date() <= due_date <= horizon.date():
            assignments.append((due_date, course.get('name', 'Cours'), work.get('title', 'Devoir')))
    assignments.sort()
    events = calendar.events().list(calendarId='primary', timeMin=now.isoformat(), timeMax=horizon.isoformat(), singleEvents=True, orderBy='startTime').execute(num_retries=3).get('items', [])
    busy = {}
    for event in events:
      start, end = event.get('start', {}).get('dateTime'), event.get('end', {}).get('dateTime')
      if start and end:
        start_dt = datetime.datetime.fromisoformat(start.replace('Z', '+00:00')).astimezone(tz)
        end_dt = datetime.datetime.fromisoformat(end.replace('Z', '+00:00')).astimezone(tz)
        busy.setdefault(start_dt.date(), []).append((start_dt, end_dt))
    created = []
    for due_date, course_name, title in assignments:
      for number in range(1, sessions_per_assignment + 1):
        candidate = None
        day = min(due_date - datetime.timedelta(days=number - 1), horizon.date())
        while day >= now.date() and candidate is None:
          if day.weekday() < 5:
            for hour in range(16, 20):
              for minute in (0, 15, 30, 45):
                slot = datetime.datetime.combine(day, datetime.time(hour, minute), tzinfo=tz)
                end_slot = slot + datetime.timedelta(minutes=15)
                if slot <= now or any(slot < b_end and end_slot > b_start for b_start, b_end in busy.get(day, [])):
                  continue
                candidate = slot
                break
              if candidate:
                break
          day -= datetime.timedelta(days=1)
        if candidate is None:
          continue
        end_slot = candidate + datetime.timedelta(minutes=15)
        body = {'summary': f'Révision 15 min — {title} ({number}/{sessions_per_assignment})', 'description': f'Cours : {course_name}\nÉchéance : {due_date.isoformat()}\nObjectif : avancer une étape précise du devoir.', 'start': {'dateTime': candidate.isoformat(), 'timeZone': TIMEZONE}, 'end': {'dateTime': end_slot.isoformat(), 'timeZone': TIMEZONE}}
        response = calendar.events().insert(calendarId='primary', body=body).execute(num_retries=3)
        created.append({'title': response.get('summary'), 'start': candidate.isoformat(), 'due_date': due_date.isoformat(), 'link': response.get('htmlLink')})
        busy.setdefault(candidate.date(), []).append((candidate, end_slot))
    expected = len(assignments) * sessions_per_assignment
    return {'created': created, 'created_count': len(created), 'unscheduled_count': expected - len(created), 'message': 'Rétroplanning créé.' if created else 'Aucune séance créée : aucun devoir dans la période ou aucun créneau libre.'}
  except Exception as e:
    return f"Erreur lors de la création du rétroplanning : {str(e)}"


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
    return f'Erreur lors de la recherche dans les documents de cours : {str(e)}'


# Liste exportable directement pour la configuration de l'agent
@tool
def break_down_and_schedule_task(assignment_title: str, due_date_iso: str, estimated_hours: float = 2.0, start_datetime_iso: str = "") -> str:
  """Découpe un devoir en sprints de 25 minutes et planifie le premier sprint optionnel."""
  try:
    hours = max(0.0, float(estimated_hours))
    count = max(1, int(hours * 60 / 25 + 0.999))
    steps = [f"{i}. Sprint {i} (25 min) : avancer une partie précise de « {assignment_title} »." for i in range(1, count + 1)]
    scheduled = ""
    if start_datetime_iso:
      start = datetime.datetime.fromisoformat(start_datetime_iso)
      if start.tzinfo is None:
        start = start.replace(tzinfo=ZoneInfo(TIMEZONE))
      end = start + datetime.timedelta(minutes=25)
      event = calendar_service.events().insert(calendarId='primary', body={
          'summary': f'Sprint de concentration : {assignment_title}',
          'description': f'Premier sprint Pomodoro. Échéance : {due_date_iso}',
          'start': {'dateTime': start.isoformat(), 'timeZone': TIMEZONE},
          'end': {'dateTime': end.isoformat(), 'timeZone': TIMEZONE},
      }).execute()
      scheduled = f"\nPremier sprint ajouté à Calendar : {event.get('htmlLink', 'oui')}."
    return f"Micro-tâches pour {assignment_title} (échéance : {due_date_iso}) :\n" + "\n".join(steps) + scheduled
  except Exception as e:
    return f"Erreur lors du découpage ou de la planification : {e}"


@tool
def generate_audio_summary(text_to_read: str, filename: str = "summary.mp3") -> str:
  """Génère un fichier audio MP3 local à partir du texte fourni."""
  try:
    from gtts import gTTS
    output_dir = os.path.join(BASE_DIR, 'audio_outputs')
    os.makedirs(output_dir, exist_ok=True)
    safe_name = os.path.basename(filename)
    if not safe_name.lower().endswith('.mp3'):
      safe_name += '.mp3'
    path = os.path.join(output_dir, safe_name)
    gTTS(text=text_to_read, lang='fr').save(path)
    return f"Audio créé : {path}"
  except Exception as e:
    return f"Erreur lors de la génération audio : {e}"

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
    list_calendar_events,
    add_event_to_calendar,
    analyze_cognitive_load,
    create_study_microplan,
    search_course_documents,
    break_down_and_schedule_task,
    generate_audio_summary,
]

