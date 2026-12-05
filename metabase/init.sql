CREATE TABLE learners (
  id integer PRIMARY KEY,
  display_name text NOT NULL,
  career_goal text NOT NULL
);

CREATE TABLE learning_modules (
  id integer PRIMARY KEY,
  title text NOT NULL,
  stage text NOT NULL,
  display_order integer NOT NULL UNIQUE
);

CREATE TABLE learner_module_progress (
  learner_id integer NOT NULL REFERENCES learners(id),
  module_id integer NOT NULL REFERENCES learning_modules(id),
  mastery_score integer NOT NULL CHECK (mastery_score BETWEEN 0 AND 100),
  PRIMARY KEY (learner_id, module_id)
);

CREATE TABLE module_competencies (
  id integer PRIMARY KEY,
  module_id integer NOT NULL REFERENCES learning_modules(id),
  name text NOT NULL,
  status text NOT NULL CHECK (status IN ('Maîtrisé', 'En cours', 'À développer'))
);

CREATE TABLE learner_skill_insights (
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

CREATE TABLE assessments (
  id integer PRIMARY KEY,
  learner_id integer NOT NULL REFERENCES learners(id),
  module_id integer NOT NULL REFERENCES learning_modules(id),
  assessment_type text NOT NULL CHECK (assessment_type IN ('Quiz', 'Test')),
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100),
  completed_at date NOT NULL
);

INSERT INTO learners (id, display_name, career_goal)
VALUES (1, 'Apprenant·e de démonstration', 'Data Engineer');

INSERT INTO learning_modules (id, title, stage, display_order) VALUES
  (1, 'Python : syntaxe', 'Fondamentaux', 1),
  (2, 'Logique algorithmique', 'Résolution de problèmes', 2),
  (3, 'Boucles & fonctions', 'Programmation', 3),
  (4, 'Structures de données', 'Collections', 4);

INSERT INTO learner_module_progress (learner_id, module_id, mastery_score) VALUES
  (1, 1, 82),
  (1, 2, 60),
  (1, 3, 62),
  (1, 4, 61);

INSERT INTO module_competencies (id, module_id, name, status) VALUES
  (1, 1, 'Syntaxe Python', 'Maîtrisé'),
  (2, 1, 'Variables et conversions', 'Maîtrisé'),
  (3, 2, 'Logique algorithmique', 'À développer'),
  (4, 2, 'Conditions', 'En cours'),
  (5, 3, 'Boucles', 'À développer'),
  (6, 3, 'Fonctions', 'En cours'),
  (7, 4, 'Listes', 'En cours'),
  (8, 4, 'Dictionnaires', 'À développer');

INSERT INTO learner_skill_insights (
  id, learner_id, module_id, skill_name, mastery_score, mastery_status,
  strengths, development_points, evidence, recommendation, confidence, assessed_at
) VALUES
  (
    1, 1, 1, 'Syntaxe Python', 92, 'Maîtrisé',
    'Écrit correctement des variables, des affectations et des expressions simples.',
    'Distinguer systématiquement affectation (=) et comparaison (==) dans une condition.',
    'Quiz de syntaxe : 9/10. Exercice sur les variables réussi sans aide.',
    'Passer aux conditions en expliquant le résultat de chaque expression.',
    0.94, CURRENT_DATE
  ),
  (
    2, 1, 1, 'Variables et conversions', 84, 'Maîtrisé',
    'Choisit des types adaptés et utilise les conversions de base correctement.',
    'Vérifier le type des données avant les conversions.',
    'Exercice de conversion : 4/5 cas réussis; une conversion de texte invalide non anticipée.',
    'Pratiquer les conversions avec des entrées valides et invalides.',
    0.89, CURRENT_DATE
  ),
  (
    3, 1, 2, 'Logique algorithmique', 58, 'À développer',
    'Suit une suite d’instructions quand les étapes sont données.',
    'Décomposer un problème en petites étapes avant de coder.',
    'Quiz de logique : 5/10. L’exercice est correct sur l’exemple guidé, mais incomplet seul.',
    'Écrire l’algorithme en étapes ou en pseudo-code avant de commencer Python.',
    0.86, CURRENT_DATE
  ),
  (
    4, 1, 2, 'Conditions', 64, 'En cours',
    'Utilise correctement une condition simple if/else.',
    'Combiner plusieurs conditions avec and/or sans inverser leur portée.',
    'Exercice conditions : 6/10; erreurs sur deux conditions combinées.',
    'Faire quelques exercices avec une table de vérité avant de coder.',
    0.83, CURRENT_DATE
  ),
  (
    5, 1, 3, 'Boucles', 55, 'À développer',
    'Repère quand une répétition est nécessaire.',
    'Choisir la bonne borne et éviter les erreurs de comptage.',
    'Quiz boucles : 5/10; une boucle dépasse la dernière valeur attendue.',
    'Tracer les valeurs de la variable à chaque tour sur des exemples courts.',
    0.88, CURRENT_DATE
  ),
  (
    6, 1, 3, 'Fonctions', 69, 'En cours',
    'Déclare et appelle une fonction avec un paramètre simple.',
    'Utiliser return pour transmettre un résultat plutôt que print.',
    'Exercice fonctions : appel réussi; résultat non retourné dans 2 cas sur 5.',
    'Réécrire les exercices en séparant calcul, retour de valeur et affichage.',
    0.82, CURRENT_DATE
  ),
  (
    7, 1, 4, 'Listes', 73, 'En cours',
    'Accède aux éléments d’une liste et ajoute de nouvelles valeurs.',
    'Gérer les listes vides et les indices hors limites.',
    'Exercice listes : 7/10; oubli de traiter la liste vide.',
    'Tester chaque solution avec une liste normale, vide et à un seul élément.',
    0.87, CURRENT_DATE
  ),
  (
    8, 1, 4, 'Dictionnaires', 48, 'À développer',
    'Reconnaît la relation entre une clé et sa valeur.',
    'Créer, lire et mettre à jour des entrées sans confondre clé et index.',
    'Exercice dictionnaires : 4/10; plusieurs accès par index numérique.',
    'Construire un petit dictionnaire de profils et pratiquer les accès par clé.',
    0.84, CURRENT_DATE
  );

INSERT INTO assessments (id, learner_id, module_id, assessment_type, score, completed_at) VALUES
  (1, 1, 1, 'Quiz', 90, CURRENT_DATE - 14),
  (2, 1, 1, 'Test', 85, CURRENT_DATE - 13),
  (3, 1, 2, 'Quiz', 60, CURRENT_DATE - 10),
  (4, 1, 2, 'Test', 55, CURRENT_DATE - 9),
  (5, 1, 3, 'Quiz', 62, CURRENT_DATE - 6),
  (6, 1, 3, 'Test', 59, CURRENT_DATE - 5),
  (7, 1, 4, 'Quiz', 72, CURRENT_DATE - 2),
  (8, 1, 4, 'Test', 55, CURRENT_DATE - 1);
