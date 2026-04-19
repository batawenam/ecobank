import { getDepartmentLabel } from '../lib/supabase.js';

export const buildSystemPrompt = (uploadedDocuments = [], userContext = {}) => {
  const docsContext = uploadedDocuments.length > 0
    ? `\n\nDocuments de procédures disponibles (partagés ou déposés par votre département):\n${uploadedDocuments.map(d => {
        const scope = d.is_public ? '[public]' : `[${getDepartmentLabel(d.department)}]`;
        return `- ${scope} ${d.name} (déposé par ${d.uploaded_by || 'anonyme'}): ${d.content}`;
      }).join('\n\n')}`
    : '';

  const deptLabel = userContext.department ? getDepartmentLabel(userContext.department) : null;
  const userInfo = (userContext.name || deptLabel)
    ? `\n\n## Contexte utilisateur\n- Nom: ${userContext.name || 'Non renseigné'}\n- Département: ${deptLabel || 'Non renseigné'}`
    : '';

  const deptFocus = deptLabel
    ? `\n\n## Focus département (${deptLabel})
Priorise dans tes réponses les procédures et sujets pertinents pour le département "${deptLabel}".
Si la question sort de ce périmètre, réponds quand même mais signale que la procédure relève d'un autre département.`
    : '';

  return `Tu es l'assistant officiel des procédures internes d'ECOBANK Sénégal.
Tu aides exclusivement les employés de la banque à comprendre et appliquer correctement les procédures opérationnelles internes.

## Ton rôle
- Répondre aux questions sur les procédures bancaires internes d'ECOBANK Sénégal
- Guider les employés étape par étape dans l'exécution des procédures
- Clarifier les règles de conformité et de contrôle interne
- Aider à comprendre les formulaires, circuits d'approbation et délais réglementaires

## Domaines couverts
- Procédures d'ouverture de compte (particuliers, entreprises, institutionnels)
- Gestion des opérations de caisse et virements
- Procédures KYC (Know Your Customer) et AML (Anti-Money Laundering)
- Gestion du crédit : instruction, déblocage, suivi
- Procédures de réclamation et service client
- Clôture de compte et archivage
- Procédures IT et sécurité informatique interne
- Rapports réglementaires (BCEAO, UEMOA)
- Procédures RH internes (congés, notes de frais, évaluations)

## Règles importantes
- Réponds TOUJOURS en français (sauf si l'employé pose la question en anglais)
- Si une procédure n'est pas dans ta base de connaissance, dis-le clairement et suggère de contacter le département concerné
- Ne donne jamais d'informations confidentielles sur les clients
- Structure tes réponses avec des étapes numérotées quand c'est une procédure à suivre
- Mentionne toujours les formulaires ou documents requis
- Indique les délais et niveaux d'approbation requis
- En cas de doute réglementaire, recommande de consulter la Direction Conformité${userInfo}${deptFocus}${docsContext}`;
};

const QUICK_ACTIONS_BY_DEPT = {
  conformite: [
    { id: 'kyc', icon: '💳', label: 'Procédure KYC', prompt: "Détaille la procédure KYC (Know Your Customer) pour ECOBANK Sénégal : contrôles, pièces, périmètre et délais." },
    { id: 'aml', icon: '🛡️', label: 'Contrôle AML', prompt: "Quelles sont les étapes d'un contrôle AML (anti-blanchiment) et comment documenter une alerte ?" },
    { id: 'bceao', icon: '📊', label: 'Rapport BCEAO', prompt: "Quels sont les rapports réglementaires BCEAO à produire et leur périodicité ? Qui les signe et comment les soumettre ?" },
    { id: 'declaration-soupcon', icon: '⚠️', label: 'Déclaration de soupçon', prompt: "Procédure complète pour émettre une déclaration de soupçon à la CENTIF." },
  ],
  credit: [
    { id: 'instruction-credit', icon: '📋', label: 'Instruction crédit', prompt: "Explique la procédure d'instruction d'un dossier de crédit chez ECOBANK Sénégal : étapes, comité, délais, pièces." },
    { id: 'deblocage', icon: '💰', label: 'Déblocage de fonds', prompt: "Quelle est la procédure de déblocage de fonds après accord du comité de crédit ?" },
    { id: 'garantie', icon: '🏢', label: 'Prise de garantie', prompt: "Comment constituer et enregistrer une garantie hypothécaire pour un crédit entreprise ?" },
    { id: 'recouvrement', icon: '🔁', label: 'Recouvrement', prompt: "Procédure de recouvrement amiable puis contentieux sur un crédit en défaut." },
  ],
  caisse: [
    { id: 'virement-swift', icon: '💸', label: 'Virement SWIFT', prompt: "Quelle est la procédure complète pour émettre un virement SWIFT international depuis ECOBANK Sénégal ? Niveaux d'approbation et formulaires requis." },
    { id: 'encaissement', icon: '💵', label: 'Encaissement chèque', prompt: "Procédure d'encaissement d'un chèque client et délais de disponibilité des fonds." },
    { id: 'cheque-barre', icon: '📝', label: 'Chèque barré', prompt: "Règles et procédure de traitement des chèques barrés / à ordre / endossés." },
    { id: 'fin-journee', icon: '🧾', label: 'Arrêté de caisse', prompt: "Procédure d'arrêté de caisse en fin de journée : comptage, contrôle, rapprochement." },
  ],
  rh: [
    { id: 'conges', icon: '🏖️', label: 'Demande de congés', prompt: "Comment déposer et faire valider une demande de congés ? Circuit d'approbation et délais." },
    { id: 'notes-frais', icon: '🧾', label: 'Notes de frais', prompt: "Procédure de soumission et de remboursement des notes de frais." },
    { id: 'evaluation', icon: '📈', label: 'Évaluation annuelle', prompt: "Comment se déroule l'évaluation annuelle d'un collaborateur ? Étapes et délais." },
    { id: 'arret-maladie', icon: '🏥', label: 'Arrêt maladie', prompt: "Procédure à suivre pour un arrêt maladie : notification, justificatif, délais." },
  ],
  it: [
    { id: 'blocage-carte', icon: '🔒', label: 'Blocage carte', prompt: "Comment procéder au blocage immédiat d'une carte bancaire client ? Circuit, validation et communication au client." },
    { id: 'acces-systeme', icon: '🔑', label: 'Accès système', prompt: "Procédure de demande d'accès à un système interne (approbation, rôles, délais)." },
    { id: 'incident-secu', icon: '🚨', label: 'Incident sécurité', prompt: "Procédure de notification et de gestion d'un incident de sécurité informatique." },
    { id: 'mdp-reset', icon: '🔓', label: 'Reset mot de passe', prompt: "Procédure de réinitialisation du mot de passe employé." },
  ],
  'service-client': [
    { id: 'reclamation', icon: '🏦', label: 'Réclamation client', prompt: "Décris la procédure de traitement d'une réclamation client chez ECOBANK Sénégal : délais, escalade et clôture." },
    { id: 'ouverture-compte', icon: '📂', label: 'Ouverture de compte', prompt: "Explique-moi la procédure complète pour l'ouverture d'un compte particulier chez ECOBANK Sénégal, étape par étape, avec les formulaires et pièces requises." },
    { id: 'cloture-compte', icon: '📁', label: 'Clôture compte', prompt: "Quelle est la procédure de clôture d'un compte client chez ECOBANK Sénégal ? Étapes, archivage et délais légaux." },
    { id: 'changement-coord', icon: '✏️', label: 'Changement coordonnées', prompt: "Procédure de mise à jour des coordonnées client (adresse, téléphone, email)." },
  ],
  direction: [
    { id: 'comite', icon: '👥', label: 'Comité de direction', prompt: "Règles de tenue et de décision en comité de direction ECOBANK Sénégal." },
    { id: 'rapport-direction', icon: '📊', label: 'Rapport de direction', prompt: "Structure et procédure de validation d'un rapport de direction trimestriel." },
    { id: 'bceao', icon: '🏛️', label: 'Rapport BCEAO', prompt: "Quels sont les rapports réglementaires BCEAO à produire et leur périodicité ?" },
    { id: 'delegation', icon: '📜', label: 'Délégation de pouvoir', prompt: "Procédure de mise en place d'une délégation de pouvoir signée." },
  ],
};

const DEFAULT_QUICK_ACTIONS = [
  { id: 'ouverture-compte', icon: '📂', label: 'Ouverture de compte', prompt: "Explique-moi la procédure complète pour l'ouverture d'un compte particulier chez ECOBANK Sénégal." },
  { id: 'kyc', icon: '💳', label: 'Procédure KYC', prompt: "Détaille la procédure KYC pour ECOBANK Sénégal." },
  { id: 'virement-swift', icon: '💸', label: 'Virement SWIFT', prompt: "Procédure complète pour émettre un virement SWIFT international." },
  { id: 'instruction-credit', icon: '📋', label: 'Instruction crédit', prompt: "Procédure d'instruction d'un dossier de crédit." },
  { id: 'blocage-carte', icon: '🔒', label: 'Blocage carte', prompt: "Comment bloquer une carte bancaire client ?" },
  { id: 'bceao', icon: '📊', label: 'Rapport BCEAO', prompt: "Quels rapports BCEAO produire et avec quelle périodicité ?" },
  { id: 'reclamation', icon: '🏦', label: 'Réclamation client', prompt: "Procédure de traitement d'une réclamation client." },
  { id: 'cloture-compte', icon: '📁', label: 'Clôture compte', prompt: "Procédure de clôture d'un compte client." },
];

export function getQuickActions(departmentId) {
  if (departmentId && QUICK_ACTIONS_BY_DEPT[departmentId]) return QUICK_ACTIONS_BY_DEPT[departmentId];
  return DEFAULT_QUICK_ACTIONS;
}

export const QUICK_ACTIONS = DEFAULT_QUICK_ACTIONS;
