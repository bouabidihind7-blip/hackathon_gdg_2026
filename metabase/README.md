# Metabase local pour MINDIX

Cette configuration lance Metabase et une base PostgreSQL locale contenant uniquement des données fictives.

## Démarrer

1. Copier `.env.example` vers `.env` dans ce dossier et choisir une valeur locale pour `POSTGRES_PASSWORD`.
2. Depuis ce dossier, lancer `docker compose up -d`.
3. Ouvrir [http://localhost:3000](http://localhost:3000) et terminer la configuration initiale de Metabase.
4. Dans Metabase, ajouter une base de données PostgreSQL avec ces paramètres :
   - Hôte : `analytics-db`
   - Port : `5432`
   - Base : `mindix_analytics`
   - Utilisateur : `mindix`
   - Mot de passe : la valeur de `POSTGRES_PASSWORD` dans `.env`

Le script `init.sql` est exécuté automatiquement à la première création du volume PostgreSQL. Il contient un profil fictif, quatre modules Python, des notes et des diagnostics de compétences simulant la sortie d’un agent IA. Ces diagnostics sont des exemples, pas des évaluations produites par un modèle connecté.

Pour mettre à jour une base locale déjà créée avec ce profil de démonstration, lancer depuis ce dossier :

```powershell
docker compose cp update-demo-profile.sql analytics-db:/tmp/update-demo-profile.sql
docker compose exec -T analytics-db psql -v ON_ERROR_STOP=1 -U mindix -d mindix_analytics -f /tmp/update-demo-profile.sql
```

Les lignes de `learner_skill_insights` sont marquées `agent_demo` afin de distinguer les exemples d’une future analyse réelle.

Pour arrêter les services sans supprimer les données : `docker compose down`.
