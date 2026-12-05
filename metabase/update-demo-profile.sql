BEGIN;

CREATE TABLE IF NOT EXISTS learner_skill_insights (
  id integer PRIMARY KEY,
  learner_id integer NOT NULL REFERENCES learners(id),
  module_id integer NOT NULL REFERENCES learning_modules(id),
  skill_name text NOT NULL,
  mastery_score integer NOT NULL CHECK (mastery_score BETWEEN 0 AND 100),
  mastery_status text NOT NULL CHECK (
    mastery_status IN ('Maîtrisé', 'En cours', 'À développer')
  ),
  strengths text NOT NULL,
  development_points text NOT NULL,
  evidence text NOT NULL,
  recommendation text NOT NULL,
  confidence numeric(4, 3) NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  generated_by text NOT NULL DEFAULT 'agent_demo',
  assessed_at date NOT NULL
);

DELETE FROM learner_skill_insights WHERE learner_id <> 1;
DELETE FROM assessments WHERE learner_id <> 1;
DELETE FROM learner_module_progress WHERE learner_id <> 1;
DELETE FROM learners WHERE id <> 1;

UPDATE learners
SET display_name = 'Apprenant·e de démonstration',
    career_goal = 'Data Engineer'
WHERE id = 1;

UPDATE learning_modules
SET title = CASE id
      WHEN 1 THEN 'Python : syntaxe'
      WHEN 2 THEN 'Logique algorithmique'
      WHEN 3 THEN 'Boucles & fonctions'
      WHEN 4 THEN 'Structures de données'
      ELSE title
    END,
    stage = CASE id
      WHEN 1 THEN 'Fondamentaux'
      WHEN 2 THEN 'Résolution de problèmes'
      WHEN 3 THEN 'Programmation'
      WHEN 4 THEN 'Collections'
      ELSE stage
    END;

UPDATE learner_module_progress
SET mastery_score = CASE module_id
      WHEN 1 THEN 88
      WHEN 2 THEN 61
      WHEN 3 THEN 62
      WHEN 4 THEN 61
      ELSE mastery_score
    END
WHERE learner_id = 1;

ALTER TABLE module_competencies
  DROP CONSTRAINT IF EXISTS module_competencies_status_check;
ALTER TABLE module_competencies
  ADD CONSTRAINT module_competencies_status_check
  CHECK (status IN ('Maîtrisé', 'En cours', 'À développer'));

DELETE FROM module_competencies;
INSERT INTO module_competencies (id, module_id, name, status) VALUES
  (1, 1, 'Syntaxe Python', 'Maîtrisé'),
  (2, 1, 'Variables et conversions', 'Maîtrisé'),
  (3, 2, 'Logique algorithmique', 'À développer'),
  (4, 2, 'Conditions', 'En cours'),
  (5, 3, 'Boucles', 'À développer'),
  (6, 3, 'Fonctions', 'En cours'),
  (7, 4, 'Listes', 'En cours'),
  (8, 4, 'Dictionnaires', 'À développer');

UPDATE assessments
SET score = CASE id
      WHEN 1 THEN 90
      WHEN 2 THEN 85
      WHEN 3 THEN 60
      WHEN 4 THEN 55
      WHEN 5 THEN 62
      WHEN 6 THEN 59
      WHEN 7 THEN 72
      WHEN 8 THEN 55
      ELSE score
    END
WHERE learner_id = 1;

INSERT INTO learner_skill_insights (
  id, learner_id, module_id, skill_name, mastery_score, mastery_status,
  strengths, development_points, evidence, recommendation, confidence,
  generated_by, assessed_at
) VALUES
  (
    1, 1, 1, 'Syntaxe Python', 92, 'Maîtrisé',
    'Écrit correctement des variables, des affectations et des expressions simples.',
    'Distinguer systématiquement affectation (=) et comparaison (==) dans une condition.',
    'Quiz de syntaxe : 9/10. Exercice sur les variables réussi sans aide.',
    'Passer aux conditions en expliquant le résultat de chaque expression.',
    0.94, 'agent_demo', CURRENT_DATE
  ),
  (
    2, 1, 1, 'Variables et conversions', 84, 'Maîtrisé',
    'Choisit des types adaptés et utilise les conversions de base correctement.',
    'Vérifier le type des données avant les conversions.',
    'Exercice de conversion : 4/5 cas réussis; une conversion de texte invalide non anticipée.',
    'Pratiquer les conversions avec des entrées valides et invalides.',
    0.89, 'agent_demo', CURRENT_DATE
  ),
  (
    3, 1, 2, 'Logique algorithmique', 58, 'À développer',
    'Suit une suite d’instructions quand les étapes sont données.',
    'Décomposer un problème en petites étapes avant de coder.',
    'Quiz de logique : 5/10. L’exercice est correct sur l’exemple guidé, mais incomplet seul.',
    'Écrire l’algorithme en étapes ou en pseudo-code avant de commencer Python.',
    0.86, 'agent_demo', CURRENT_DATE
  ),
  (
    4, 1, 2, 'Conditions', 64, 'En cours',
    'Utilise correctement une condition simple if/else.',
    'Combiner plusieurs conditions avec and/or sans inverser leur portée.',
    'Exercice conditions : 6/10; erreurs sur deux conditions combinées.',
    'Faire quelques exercices avec une table de vérité avant de coder.',
    0.83, 'agent_demo', CURRENT_DATE
  ),
  (
    5, 1, 3, 'Boucles', 55, 'À développer',
    'Repère quand une répétition est nécessaire.',
    'Choisir la bonne borne et éviter les erreurs de comptage.',
    'Quiz boucles : 5/10; une boucle dépasse la dernière valeur attendue.',
    'Tracer les valeurs de la variable à chaque tour sur des exemples courts.',
    0.88, 'agent_demo', CURRENT_DATE
  ),
  (
    6, 1, 3, 'Fonctions', 69, 'En cours',
    'Déclare et appelle une fonction avec un paramètre simple.',
    'Utiliser return pour transmettre un résultat plutôt que print.',
    'Exercice fonctions : appel réussi; résultat non retourné dans 2 cas sur 5.',
    'Réécrire les exercices en séparant calcul, retour de valeur et affichage.',
    0.82, 'agent_demo', CURRENT_DATE
  ),
  (
    7, 1, 4, 'Listes', 73, 'En cours',
    'Accède aux éléments d’une liste et ajoute de nouvelles valeurs.',
    'Gérer les listes vides et les indices hors limites.',
    'Exercice listes : 7/10; oubli de traiter la liste vide.',
    'Tester chaque solution avec une liste normale, vide et à un seul élément.',
    0.87, 'agent_demo', CURRENT_DATE
  ),
  (
    8, 1, 4, 'Dictionnaires', 48, 'À développer',
    'Reconnaît la relation entre une clé et sa valeur.',
    'Créer, lire et mettre à jour des entrées sans confondre clé et index.',
    'Exercice dictionnaires : 4/10; plusieurs accès par index numérique.',
    'Construire un petit dictionnaire de profils et pratiquer les accès par clé.',
    0.84, 'agent_demo', CURRENT_DATE
  )
ON CONFLICT (id) DO UPDATE SET
  learner_id = EXCLUDED.learner_id,
  module_id = EXCLUDED.module_id,
  skill_name = EXCLUDED.skill_name,
  mastery_score = EXCLUDED.mastery_score,
  mastery_status = EXCLUDED.mastery_status,
  strengths = EXCLUDED.strengths,
  development_points = EXCLUDED.development_points,
  evidence = EXCLUDED.evidence,
  recommendation = EXCLUDED.recommendation,
  confidence = EXCLUDED.confidence,
  generated_by = EXCLUDED.generated_by,
  assessed_at = EXCLUDED.assessed_at;

COMMIT;

SELECT
  (SELECT COUNT(*) FROM learners) AS learners,
  (SELECT COUNT(*) FROM learner_skill_insights) AS skill_insights,
  (SELECT COUNT(*) FROM assessments) AS assessments;
