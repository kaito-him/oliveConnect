import { http } from './httpClient.js';
import { Ouvrier } from '../models/Ouvrier.js';
import { Tracteur } from '../models/Tracteur.js';
import { Benne } from '../models/Benne.js';

/** Resource types as used in the URLs: /ressources/{type}. */
const MODELS = { ouvriers: Ouvrier, tracteurs: Tracteur, bennes: Benne };

const path = (type, id) => `/ressources/${type}` + (id ? `/${encodeURIComponent(id)}` : '');

export const ressourceService = {
  async list(type) {
    return MODELS[type].listFromXml(await http.get(path(type)));
  },

  async create(type, ressource) {
    return MODELS[type].fromXml(await http.post(path(type), ressource.toXml()));
  },

  async update(type, id, ressource) {
    return MODELS[type].fromXml(await http.put(path(type, id), ressource.toXml()));
  },

  /** Deactivates (disponible=false) or reactivates (disponible=true) a resource. */
  async setDisponible(type, id, disponible) {
    const action = disponible ? 'activer' : 'desactiver';
    return MODELS[type].fromXml(await http.post(`${path(type, id)}/${action}`, null));
  },
};
