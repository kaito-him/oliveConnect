import { http } from './httpClient.js';
import { Calendrier } from '../models/Calendrier.js';

export const calendrierService = {
  async getCalendrier(debut, fin, type = null) {
    let url = `/calendrier?debut=${debut}&fin=${fin}`;
    if (type) {
      url += `&type=${type}`;
    }
    
    const root = await http.get(url);
    return Calendrier.fromXml(root);
  }
};
