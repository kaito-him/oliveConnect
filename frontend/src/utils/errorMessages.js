/** Maps API error codes to French user-facing messages. */
export const ERROR_MESSAGES = {
  BAD_CREDENTIALS: 'Email ou mot de passe incorrect.',
  ACCOUNT_PENDING: "Votre inscription est en attente de validation par l'administrateur.",
  ACCOUNT_REFUSED: "Votre inscription a été refusée. Contactez l'administrateur pour plus d'informations.",
  ACCOUNT_DISABLED: "Votre compte est désactivé. Contactez l'administrateur.",
  TOO_MANY_ATTEMPTS: 'Trop de tentatives échouées. Réessayez dans 5 minutes.',
  UNAUTHENTICATED: 'Votre session a expiré. Veuillez vous reconnecter.',
  FORBIDDEN: "Vous n'avez pas les droits nécessaires pour effectuer cette action.",
  VALIDATION_ERROR: 'Les informations saisies sont invalides. Vérifiez le formulaire.',
  WEAK_PASSWORD: 'Le mot de passe est trop faible. Il doit contenir au moins une lettre et un chiffre.',
  EMAIL_ALREADY_USED: 'Cette adresse e-mail est déjà utilisée par un autre compte.',
  INVALID_XML: 'La requête envoyée est invalide.',
  NOT_FOUND: 'Élément introuvable.',
  CONFLICT: 'Cette action est en conflit avec une modification existante.',
  INTERNAL_ERROR: 'Une erreur interne est survenue. Réessayez plus tard.',
};

/** Returns a French message for any error thrown by the services layer. */
export function errorMessage(err) {
  if (err && ERROR_MESSAGES[err.code]) return ERROR_MESSAGES[err.code];
  if (err && err.status) return err.message || `Erreur inattendue (${err.status}).`;
  return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
}
