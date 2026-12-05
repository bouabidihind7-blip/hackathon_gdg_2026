import {
  BookOpen,
  Compass,
  Target,
  Trophy,
} from 'lucide-react'

export const careerPaths = [
  {
    name: 'Chef de projet',
    heading: 'Cap sur la gestion de projet.',
    summary:
      'Du cadrage des besoins jusqu’à la conduite d’un projet avec une équipe.',
    stages: [
      { phase: 'CADRAGE', title: 'Objectifs & besoins', status: 'Départ', icon: Target },
      { phase: 'ORGANISATION', title: 'Planification & priorités', status: 'Étape clé', icon: Compass },
      { phase: 'COLLABORATION', title: 'Communication d’équipe', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : piloter un projet', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Planification', 'Priorisation', 'Communication', 'Gestion des risques'],
  },
  {
    name: 'Product Designer',
    heading: 'Cap sur le design produit.',
    summary:
      'De la compréhension des besoins jusqu’au prototypage et aux tests d’une expérience.',
    stages: [
      { phase: 'RECHERCHE', title: 'Besoins des utilisateurs', status: 'Départ', icon: Target },
      { phase: 'STRUCTURE', title: 'Parcours & wireframes', status: 'Étape clé', icon: Compass },
      { phase: 'CONCEPTION', title: 'Prototypage d’interface', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : tester une expérience', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Recherche UX', 'Wireframes', 'Prototypage', 'Tests utilisateurs'],
  },
  {
    name: 'Data Engineer',
    heading: 'Cap sur le métier de Data Engineer.',
    summary:
      'Des fondamentaux Python et SQL jusqu’à la conception de pipelines de données.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Python & logique', status: 'Départ', icon: BookOpen },
      { phase: 'DONNÉES', title: 'SQL & bases de données', status: 'Étape clé', icon: Compass },
      { phase: 'INGÉNIERIE', title: 'ETL & pipelines', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : pipeline de données', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Python', 'SQL', 'ETL', 'Modélisation'],
  },
  {
    name: 'Ingénieur cybersécurité',
    heading: 'Cap sur la cybersécurité.',
    summary:
      'Des fondamentaux systèmes et réseaux jusqu’à l’analyse de situations de sécurité.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Réseaux & Linux', status: 'Départ', icon: BookOpen },
      { phase: 'PROTECTION', title: 'Sécurité applicative', status: 'Étape clé', icon: Compass },
      { phase: 'DÉTECTION', title: 'Analyse d’incidents', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : réponse à incident', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Réseaux', 'Linux', 'Sécurité web', 'Analyse d’incident'],
  },
  {
    name: 'Développeur logiciel',
    heading: 'Cap sur le développement logiciel.',
    summary:
      'Des bases de programmation jusqu’à la réalisation et aux tests d’une application.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Programmation & Git', status: 'Départ', icon: BookOpen },
      { phase: 'DÉVELOPPEMENT', title: 'API & tests', status: 'Étape clé', icon: Compass },
      { phase: 'CONCEPTION', title: 'Architecture logicielle', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : construire un service', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Programmation', 'Git', 'API REST', 'Tests'],
  },
  {
    name: 'Ingénieur IA',
    heading: 'Cap sur l’ingénierie IA.',
    summary:
      'Des bases Python et machine learning jusqu’au prototypage d’une solution IA.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Python & données', status: 'Départ', icon: BookOpen },
      { phase: 'APPRENTISSAGE', title: 'Machine learning', status: 'Étape clé', icon: Compass },
      { phase: 'IA GÉNÉRATIVE', title: 'LLM & RAG', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : assistant IA', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Python', 'Machine learning', 'LLM & RAG', 'Évaluation'],
  },
  {
    name: 'Professionnel·le de santé',
    heading: 'Cap sur l’accompagnement en santé.',
    summary:
      'De l’écoute des besoins à la coordination d’un accompagnement adapté à chaque personne.',
    stages: [
      { phase: 'ÉVALUATION', title: 'Besoins & contexte', status: 'Départ', icon: Target },
      { phase: 'ACCOMPAGNEMENT', title: 'Priorités de soin', status: 'Étape clé', icon: Compass },
      { phase: 'COORDINATION', title: 'Collaboration d’équipe', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : construire un suivi', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Écoute active', 'Évaluation des besoins', 'Coordination', 'Suivi'],
  },
  {
    name: 'Analyste financier·ère',
    heading: 'Cap sur l’analyse financière.',
    summary:
      'De l’analyse des données financières à des recommandations éclairées pour l’activité.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Lire les états financiers', status: 'Départ', icon: BookOpen },
      { phase: 'ANALYSE', title: 'Budgets & indicateurs', status: 'Étape clé', icon: Compass },
      { phase: 'PRÉVISION', title: 'Scénarios & tendances', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : éclairer une décision', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Analyse financière', 'Budgétisation', 'Prévision', 'Conseil'],
  },
  {
    name: 'Architecte',
    heading: 'Cap sur la conception architecturale.',
    summary:
      'Des besoins d’un lieu à la conception de propositions cohérentes et durables.',
    stages: [
      { phase: 'EXPLORATION', title: 'Usages & contraintes', status: 'Départ', icon: Target },
      { phase: 'CONCEPTION', title: 'Esquisses & volumes', status: 'Étape clé', icon: Compass },
      { phase: 'DÉVELOPPEMENT', title: 'Matériaux & solutions', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : présenter un projet', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Analyse des usages', 'Conception', 'Matériaux', 'Présentation'],
  },
  {
    name: 'Enseignant·e',
    heading: 'Cap sur la transmission des savoirs.',
    summary:
      'De la définition d’objectifs d’apprentissage à la création d’expériences pédagogiques.',
    stages: [
      { phase: 'EXPLORATION', title: 'Besoins des apprenants', status: 'Départ', icon: Target },
      { phase: 'CONCEPTION', title: 'Objectifs & séquences', status: 'Étape clé', icon: Compass },
      { phase: 'ANIMATION', title: 'Pédagogie & échanges', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : concevoir une leçon', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Pédagogie', 'Conception de cours', 'Communication', 'Évaluation'],
  },
]
