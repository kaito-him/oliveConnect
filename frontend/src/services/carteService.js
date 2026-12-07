import { http } from './httpClient.js';
import { tokenStore } from './tokenStore.js';
import { CarteVerger } from '../models/CarteVerger.js';

export const carteService = {
  async getVergers() {
    const isLoggedIn = !!tokenStore.get();
    const endpoint = isLoggedIn ? '/carte' : '/public/carte';
    
    const root = await http.get(endpoint);
    return CarteVerger.listFromXml(root);
  }
};
