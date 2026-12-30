---
title: Journal de stabilisation
when: pour connaître les bugs corrigés et l’avancement
tags: [journal, bugs, avancement, parcours]
covers: []
reviewed: 2026-12-30
---

# Journal de stabilisation

État : stabilisation faite, aucun commit.

Branche : `stabilisation/2026-12-29` (partie de `upstream/main-rojo`).

## Étape 0 : existant à l'arrivée
- Présent : tests du backend (3 unitaires, 5 de bout en bout), README et docs de besoins.
- Absent : carte, script, hooks, règles AGENTS.md / CLAUDE.md, tests navigateur, liste de bugs.

## Environnement retenu
Voir [commandes](commandes.md). Base `rtn_test` créée le 2026-12-29, vide à la création.

## Parcours essentiels (déduits, aucune liste fournie)
Voir `frontend/e2e/parcours.spec.ts` (P1 à P13).

## Avancement
- Phases 1 à 3 faites. Relecture par un sous-agent, puis corrections.
- 13 parcours passés 3 fois de suite (39/39) ; copie neuve : installation, build, types, lint et tests réussis.
- Aucun commit : en attente du signal de l'utilisateur.

## Bugs
| Id | Gravité | Description | État |
|---|---|---|---|
| P6 | gênant | Montant avec espaces (« 450 000 ») refusé | corrigé |
| P7 | gênant | Double clic : deux lignes enregistrées | corrigé |
| P8 | gênant | Supprimer la ligne en cours de modification bloquait la saisie suivante | corrigé |
| P9 | gênant | Session perdue : l'écran restait sur place | corrigé |
| P10 | gênant | Changement perdu s’il survenait pendant l’ouverture de la page | corrigé |
| P11 | gênant | Les rubriques d'une date passée montraient les lignes du jour | corrigé |
| P12 | gênant | Temps réel coupé définitivement après un redémarrage du serveur | corrigé |
| P13 | gênant | Une réponse en retard effaçait une saisie récente | corrigé |
| R1 | bloquant | Blocage après 5 échecs contournable par essais simultanés | corrigé |
| R2 | gênant | Changer de mot de passe laissait les autres sessions ouvertes | corrigé |
| R3 | gênant | Créations simultanées de la journée : erreur 500 | corrigé |
| R4 | gênant | Écran resté sur la veille après minuit | corrigé, non testé |
| R5 | mineur | Session perdue : plusieurs rechargements d'affilée quand plusieurs requêtes sont refusées ; rendait P9 instable | corrigé (2026-12-30), P9 : 13/13 |
| B5 | mineur | Erreur 401 dans la console à l'ouverture sans session | non corrigé |

## Voir aussi
- [Commandes](commandes.md)
- [Questions](questions.md)

## Parcours instables (plan A, 2026-12-30)
Trois passages complets : 21/21, puis 20/21 (P9), puis 20/21 (P4). P4 et P9 rejoués 5 fois chacun : 10/10. Non corrigé.
- P9 : la redirection vers la connexion arrive avant la saisie du test.
- P4 : la page de connexion ne s'affiche pas ; cause inconnue.
- A3 (2026-12-30) : un échec, puis 8/8. Le second navigateur affiche « mot de passe incorrect » avec des champs vides, machine chargée ; cause inconnue, non corrigé.
