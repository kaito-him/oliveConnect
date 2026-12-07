/**
 * Maps every enum value from the data dictionary to a
 * { label, variant } pair used by <Badge>.
 * variant must be one of: default | primary | secondary | accent |
 *                          success | warning | danger | ghost
 */
export const STATUS_VARIANTS = {
  /* Utilisateur.statut */
  EN_ATTENTE: { label: 'En attente',  variant: 'warning'   },
  ACTIF:      { label: 'Actif',       variant: 'success'   },
  DESACTIVE:  { label: 'Désactivé',   variant: 'ghost'     },
  REFUSE:     { label: 'Refusé',      variant: 'danger'    },

  /* Verger.statut */
  A_RECOLTER: { label: 'À récolter',  variant: 'accent'    },
  EN_COURS:   { label: 'En cours',    variant: 'primary'   },
  RECOLTE:    { label: 'Récolté',     variant: 'secondary' },

  /* Verger.maturite */
  VERTE:        { label: 'Verte',        variant: 'ghost'     },
  EN_MATURATION:{ label: 'En maturation',variant: 'accent'    },
  OPTIMALE:     { label: 'Optimale',     variant: 'success'   },
  AVANCEE:      { label: 'Avancée',      variant: 'warning'   },

  /* Recolte.type */
  PLANIFIEE: { label: 'Planifiée', variant: 'primary' },
  URGENTE:   { label: 'Urgente',   variant: 'danger'  },

  /* Recolte.statut */
  DECLAREE:           { label: 'Déclarée',             variant: 'default'   },
  COMPLEMENT_DEMANDE: { label: 'Complément demandé',   variant: 'warning'   },
  VALIDEE:            { label: 'Validée',              variant: 'success'   },
  REFUSEE:            { label: 'Refusée',              variant: 'danger'    },
  // EN_COURS already defined above
  RECOLTEE:           { label: 'Récoltée',             variant: 'secondary' },
  ANNULEE:            { label: 'Annulée',              variant: 'ghost'     },

  /* Recolte.motif */
  MATURITE_AVANCEE: { label: 'Maturité avancée', variant: 'warning' },
  PLUIE_ANNONCEE:   { label: 'Pluie annoncée',   variant: 'accent'  },
  AUTRE:            { label: 'Autre',             variant: 'default' },

  /* Alerte.statut */
  NOUVELLE:              { label: 'Nouvelle',              variant: 'accent'    },
  EN_COURS_DE_TRAITEMENT:{ label: 'En cours de traitement',variant: 'primary'   },
  TRAITEE:               { label: 'Traitée',               variant: 'success'   },
  REJETEE:               { label: 'Rejetée',               variant: 'danger'    },

  /* TypeAlerte.code */
  MATURITE_OPTIMALE: { label: 'Maturité optimale', variant: 'success'  },
  PLUIE:             { label: 'Pluie',             variant: 'accent'   },
  RAVAGEURS:         { label: 'Ravageurs',         variant: 'danger'   },
  // AUTRE already defined above

  /* Tracteur/Benne/Materiel.etat */
  BON:           { label: 'Bon',            variant: 'success' },
  EN_MAINTENANCE:{ label: 'En maintenance', variant: 'warning' },
  HORS_SERVICE:  { label: 'Hors service',   variant: 'danger'  },

  /* Materiel.type */
  FILET:    { label: 'Filet',    variant: 'default' },
  VIBRATEUR:{ label: 'Vibrateur',variant: 'default' },
  // AUTRE already defined above

  /* Tournee.creneau */
  MATIN:    { label: 'Matin',    variant: 'default'  },
  APRES_MIDI:{ label: 'Après-midi',variant: 'default' },
  JOURNEE:  { label: 'Journée',  variant: 'default'  },

  /* Tournee.statut */
  // PLANIFIEE already defined above
  // EN_COURS already defined above
  TERMINEE: { label: 'Terminée', variant: 'secondary' },
  CLOTUREE: { label: 'Clôturée', variant: 'ghost'     },
  // ANNULEE already defined above

  /* Reservation.ressourceType */
  OUVRIER: { label: 'Ouvrier',  variant: 'default' },
  TRACTEUR:{ label: 'Tracteur', variant: 'default' },
  BENNE:   { label: 'Benne',   variant: 'default' },
  CHEF:    { label: 'Chef',    variant: 'default' },

  /* Reception.qualite */
  EXTRA:      { label: 'Extra',      variant: 'success'  },
  BONNE:      { label: 'Bonne',      variant: 'primary'  },
  MOYENNE:    { label: 'Moyenne',    variant: 'accent'   },
  DEFECTUEUSE:{ label: 'Défectueuse',variant: 'danger'   },

  /* Notification.priorite */
  NORMALE: { label: 'Normale', variant: 'default' },
  HAUTE:   { label: 'Haute',   variant: 'danger'  },

  /* Notification.canal */
  APP:   { label: 'Application', variant: 'primary'  },
  EMAIL: { label: 'E-mail',      variant: 'secondary' },
  SMS:   { label: 'SMS',         variant: 'accent'   },

  /* Historique.objetType */
  // RECOLTE, ALERTE, TOURNEE are entity names – not status values; skip

  /* MeteoReleve.risque */
  AUCUN: { label: 'Aucun',  variant: 'success' },
  VENT:  { label: 'Vent',   variant: 'warning' },
  GEL:   { label: 'Gel',   variant: 'danger'  },
  // PLUIE already defined above

  /* ImportLog.source */
  REFERENTIELS: { label: 'Référentiels', variant: 'default' },
  DYNAMIQUES:   { label: 'Dynamiques',  variant: 'default' },

  /* ImportLog.origine */
  MANUEL:    { label: 'Manuel',    variant: 'default' },
  PLANIFIE:  { label: 'Planifié',  variant: 'primary' },

  /* ImportLog.statut */
  SUCCES: { label: 'Succès', variant: 'success' },
  ECHEC:  { label: 'Échec',  variant: 'danger'  },

  /* Utilisateur.role */
  AGRICULTEUR:          { label: 'Agriculteur',           variant: 'secondary' },
  RESPONSABLE_COLLECTE: { label: 'Resp. collecte',         variant: 'primary'   },
  CHEF_EQUIPE:          { label: "Chef d'équipe",          variant: 'accent'    },
  RESPONSABLE_LOGISTIQUE:{ label: 'Resp. logistique',      variant: 'primary'   },
  RESPONSABLE_PRESSOIR: { label: 'Resp. pressoir',         variant: 'primary'   },
  ADMINISTRATEUR:       { label: 'Administrateur',         variant: 'danger'    },
};

/**
 * Convenience: returns label + variant for a given code,
 * falling back to { label: code, variant: 'ghost' }.
 */
export function statusBadge(code) {
  return STATUS_VARIANTS[code] ?? { label: code, variant: 'ghost' };
}
